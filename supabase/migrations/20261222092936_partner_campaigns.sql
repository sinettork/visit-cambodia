-- Private business records. Public credits are a separate, read-only projection.
create table public.partners (
  id bigint generated always as identity primary key,
  name text not null check (length(btrim(name)) between 1 and 120),
  contact_name text check (length(contact_name) <= 120),
  contact_email text check (length(contact_email) <= 254 and contact_email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  notes text check (length(notes) <= 2000),
  updated_at timestamptz not null default now()
);

create table public.partner_campaigns (
  id bigint generated always as identity primary key,
  partner_id bigint not null references public.partners(id),
  title text not null check (length(btrim(title)) between 1 and 120),
  kind text not null check (kind in ('collaboration', 'sponsorship')),
  status text not null default 'draft' check (status in ('draft', 'approved', 'paused', 'archived')),
  starts_on date,
  ends_on date,
  place_id bigint references public.places(id),
  show_credit boolean not null default false,
  credit_en text check (length(credit_en) <= 100),
  credit_km text check (length(credit_km) <= 100),
  updated_at timestamptz not null default now(),
  check (ends_on >= starts_on),
  check ((status <> 'approved' and not show_credit) or (starts_on is not null and ends_on is not null)),
  check (not show_credit or (place_id is not null
    and nullif(btrim(credit_en), '') is not null and nullif(btrim(credit_km), '') is not null))
);

create index partner_campaigns_partner on public.partner_campaigns(partner_id, updated_at desc);
create index partner_campaigns_place on public.partner_campaigns(place_id, status, ends_on);
create index partners_updated on public.partners(updated_at desc, id desc);

alter table public.partners enable row level security;
alter table public.partner_campaigns enable row level security;
revoke all on public.partners, public.partner_campaigns from public, anon, authenticated;
revoke all on sequence public.partners_id_seq, public.partner_campaigns_id_seq from public, anon, authenticated;
grant select on public.partners, public.partner_campaigns to authenticated;
grant insert (name, contact_name, contact_email, notes),
      update (name, contact_name, contact_email, notes) on public.partners to authenticated;
grant insert (partner_id, title, kind, status, starts_on, ends_on, place_id, show_credit, credit_en, credit_km),
      update (title, kind, status, starts_on, ends_on, place_id, show_credit, credit_en, credit_km)
      on public.partner_campaigns to authenticated;

create policy "administrators manage partners" on public.partners for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "administrators manage campaigns" on public.partner_campaigns for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Record field names only, in the same transaction as the change.
create policy "restrict business events" on public.admin_audit_log as restrictive for select to authenticated
  using (entity_type not in ('partner', 'campaign') or (select private.is_admin()));
create trigger audit_partners after insert or update on public.partners
  for each row execute function private.audit_admin_content_change('partner');
create trigger audit_partner_campaigns after insert or update on public.partner_campaigns
  for each row execute function private.audit_admin_content_change('campaign');

create function private.touch_business_record() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
revoke all on function private.touch_business_record() from public, anon, authenticated;
create trigger touch_partners before update on public.partners
  for each row execute function private.touch_business_record();
create trigger touch_partner_campaigns before update on public.partner_campaigns
  for each row execute function private.touch_business_record();

-- Only the two approved display names and the disclosure type may leave the admin area.
create function public.destination_credits(p_slug text)
returns table (kind text, credit_en text, credit_km text)
language sql stable security definer set search_path = '' as $$
  select distinct c.kind, c.credit_en, c.credit_km
  from public.partner_campaigns c
  join public.places p on p.id = c.place_id
  join public.provinces r on r.id = p.province_id
  where p.slug = p_slug and p.publication_status = 'published' and r.publication_status = 'published'
    and c.status = 'approved' and c.show_credit
    and (now() at time zone 'Asia/Phnom_Penh')::date between c.starts_on and c.ends_on
  order by c.kind, c.credit_en, c.credit_km;
$$;
revoke all on function public.destination_credits(text) from public;
grant execute on function public.destination_credits(text) to anon, authenticated;

-- An application is private. Only approved programs can supply a public booking link.
alter table public.partners
  add column affiliate_program text check (affiliate_program in
    ('booking.com', 'trip.com', 'agoda.com', 'klook.com', 'viator.com')),
  add column affiliate_status text not null default 'prospect'
    check (affiliate_status in ('prospect', 'applied', 'approved', 'paused', 'declined')),
  add constraint program_required check (affiliate_program is not null or affiliate_status = 'prospect'),
  add constraint partner_program_key unique (id, affiliate_program);

create unique index one_partner_per_program on public.partners(affiliate_program)
  where affiliate_program is not null;

alter table public.partner_campaigns
  drop constraint partner_campaigns_kind_check,
  add constraint partner_campaigns_kind_check check (kind in ('collaboration', 'sponsorship', 'affiliate')),
  add column affiliate_program text,
  add column affiliate_action text,
  add column affiliate_url text,
  -- Keep a link bound to its original provider even when someone edits the organization.
  add constraint campaign_program_fk foreign key (partner_id, affiliate_program)
    references public.partners(id, affiliate_program),
  add constraint campaign_offer check (
    (kind <> 'affiliate' and affiliate_program is null and affiliate_action is null and affiliate_url is null)
    or (kind = 'affiliate' and affiliate_program is not null and affiliate_action is not null
      and case affiliate_action
        when 'stay' then affiliate_program in ('booking.com', 'agoda.com', 'trip.com')
        when 'tour' then affiliate_program in ('trip.com', 'klook.com', 'viator.com')
        when 'ticket' then affiliate_program in ('trip.com', 'klook.com', 'viator.com')
        when 'flight' then affiliate_program = 'trip.com'
        when 'transfer' then affiliate_program in ('trip.com', 'klook.com', 'viator.com')
        else false end
      and ((status <> 'approved' and not show_credit) or (place_id is not null and affiliate_url is not null))
      and (affiliate_url is null or (
        length(affiliate_url) <= 2048 and affiliate_url !~ '[[:space:][:cntrl:]]'
        and strpos(affiliate_url, chr(92)) = 0
        and (starts_with(affiliate_url, 'https://' || affiliate_program || '/')
          or starts_with(affiliate_url, 'https://www.' || affiliate_program || '/'))
      ))
    )
  );

create index partner_campaigns_program on public.partner_campaigns(partner_id, affiliate_program);

-- The existing administrator RLS policies, versioning and field-only audit triggers still apply.
grant insert (affiliate_program, affiliate_status), update (affiliate_program, affiliate_status)
  on public.partners to authenticated;
grant insert (affiliate_program, affiliate_action, affiliate_url),
      update (affiliate_program, affiliate_action, affiliate_url) on public.partner_campaigns to authenticated;

-- Keep a single lookup per guide. Only this fixed projection crosses the RLS boundary.
drop function public.destination_credits(text);
create function private.destination_credits(p_slug text)
returns table (kind text, credit_en text, credit_km text,
               affiliate_program text, affiliate_action text, affiliate_url text)
language sql stable security definer set search_path = '' as $$
  select distinct c.kind, c.credit_en, c.credit_km, c.affiliate_program, c.affiliate_action, c.affiliate_url
  from public.partner_campaigns c
  join public.partners a on a.id = c.partner_id
  join public.places p on p.id = c.place_id
  join public.provinces r on r.id = p.province_id
  where p.slug = p_slug and p.publication_status = 'published' and r.publication_status = 'published'
    and c.status = 'approved' and c.show_credit
    and (now() at time zone 'Asia/Phnom_Penh')::date between c.starts_on and c.ends_on
    and (c.kind <> 'affiliate' or a.affiliate_status = 'approved')
  order by c.kind, c.credit_en, c.credit_km, c.affiliate_action, c.affiliate_url;
$$;
revoke all on function private.destination_credits(text) from public;
grant execute on function private.destination_credits(text) to anon, authenticated;

-- Resolve the private reference at definition time, without granting anon schema access.
create function public.destination_credits(p_slug text)
returns table (kind text, credit_en text, credit_km text,
               affiliate_program text, affiliate_action text, affiliate_url text)
language sql stable security invoker set search_path = ''
begin atomic
  select * from private.destination_credits(p_slug);
end;
revoke all on function public.destination_credits(text) from public;
grant execute on function public.destination_credits(text) to anon, authenticated;

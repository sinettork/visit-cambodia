-- One schedule per event. Array order is the slide order within that event.
-- Only filenames produced by the dimension-checked upload handler are used.
create function private.valid_banner_slides(slides jsonb) returns boolean
language sql immutable strict set search_path = '' as $$
  select jsonb_typeof(slides) = 'array' and jsonb_array_length(slides) between 1 and 8
    and not exists (
      select from jsonb_array_elements(slides) as s
      where (s->>'desktop') is null
        or (s->>'desktop') !~ '^banner-1920x900_[a-z0-9-]{1,100}[.]webp$'
        or (s->>'mobile') !~ '^banner-1080x1200_[a-z0-9-]{1,100}[.]webp$'
    );
$$;
revoke all on function private.valid_banner_slides(jsonb) from public, anon;
grant execute on function private.valid_banner_slides(jsonb) to authenticated;

create table public.homepage_banners (
  id bigint generated always as identity primary key,
  title_en text not null check (length(btrim(title_en)) between 1 and 150),
  title_km text not null check (length(btrim(title_km)) between 1 and 150),
  event_slug text check (event_slug ~ '^[a-z0-9-]{1,100}$'),
  slides jsonb not null check (private.valid_banner_slides(slides)),
  status text not null default 'draft' check (status in ('draft', 'published', 'paused')),
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  sort_order smallint not null default 10 check (sort_order between 0 and 999),
  slide_seconds smallint not null default 6 check (slide_seconds between 3 and 30),
  updated_at timestamptz not null default now()
);

alter table public.homepage_banners enable row level security;
revoke all on public.homepage_banners from public, anon, authenticated;
revoke all on sequence public.homepage_banners_id_seq from public, anon, authenticated;
grant select on public.homepage_banners to anon, authenticated;
grant insert (title_en, title_km, event_slug, slides, status, starts_on, ends_on, sort_order, slide_seconds),
      update (title_en, title_km, event_slug, slides, status, starts_on, ends_on, sort_order, slide_seconds),
      delete on public.homepage_banners to authenticated;

create policy "visitors read current banners" on public.homepage_banners for select to anon
  using (status = 'published' and (now() at time zone 'Asia/Phnom_Penh')::date between starts_on and ends_on);
create policy "administrators manage banners" on public.homepage_banners for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create trigger touch_homepage_banners before update on public.homepage_banners
  for each row execute function private.touch_business_record();
create trigger audit_homepage_banners after insert or update or delete on public.homepage_banners
  for each row execute function private.audit_admin_content_change('banner');
create policy "restrict banner events" on public.admin_audit_log as restrictive for select to authenticated
  using (entity_type <> 'banner' or (select private.is_admin()));

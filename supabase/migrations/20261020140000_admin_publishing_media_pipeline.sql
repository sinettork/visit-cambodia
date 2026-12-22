alter table public.places
  add column if not exists image_alt_en text,
  add column if not exists image_alt_km text,
  add column if not exists image_credit text;

alter table public.provinces
  add column if not exists publication_status text not null default 'published',
  add column if not exists banner_image_alt_en text,
  add column if not exists banner_image_alt_km text,
  add column if not exists banner_image_credit text;

alter table public.provinces
  drop constraint if exists provinces_publication_status_check;
alter table public.provinces
  add constraint provinces_publication_status_check
  check (publication_status in ('draft', 'published', 'paused'));

create index if not exists idx_provinces_publication_status_name
  on public.provinces (publication_status, name_en);

drop policy if exists "public can read provinces" on public.provinces;
create policy "public can read published provinces"
  on public.provinces
  for select to anon
  using (publication_status = 'published');
create policy "authenticated can read allowed provinces"
  on public.provinces
  for select to authenticated
  using (
    publication_status = 'published'
    or (select private.is_editor_or_admin())
  );

drop policy if exists "public can read province guides" on public.province_guides;
create policy "public can read published province guides"
  on public.province_guides
  for select to anon
  using (
    exists (
      select 1 from public.provinces p
      where p.id = province_guides.province_id
        and p.publication_status = 'published'
    )
  );
create policy "authenticated can read allowed province guides"
  on public.province_guides
  for select to authenticated
  using (
    exists (
      select 1 from public.provinces p
      where p.id = province_guides.province_id
        and (
          p.publication_status = 'published'
          or (select private.is_editor_or_admin())
        )
    )
  );

drop policy if exists "admins can write provinces" on public.provinces;
drop policy if exists "admins can update provinces" on public.provinces;
drop policy if exists "admins can delete provinces" on public.provinces;
create policy "admins can create province drafts"
  on public.provinces
  for insert to authenticated
  with check ((select private.is_editor_or_admin()) and publication_status = 'draft');
create policy "admins can update province drafts"
  on public.provinces
  for update to authenticated
  using ((select private.is_editor_or_admin()))
  with check ((select private.is_editor_or_admin()) and (publication_status = 'draft' or (select private.is_admin())));
create policy "admins can delete provinces"
  on public.provinces
  for delete to authenticated
  using ((select private.is_admin()));

drop policy if exists "admins can manage places" on public.places;
create policy "admins can create place drafts"
  on public.places
  for insert to authenticated
  with check ((select private.is_editor_or_admin()) and publication_status = 'draft');
create policy "admins can update place drafts"
  on public.places
  for update to authenticated
  using ((select private.is_editor_or_admin()))
  with check ((select private.is_editor_or_admin()) and (publication_status = 'draft' or (select private.is_admin())));
drop policy if exists "admins can delete places" on public.places;
create policy "admins can delete places"
  on public.places
  for delete to authenticated
  using ((select private.is_admin()));

drop policy if exists "admins can insert province guides" on public.province_guides;
drop policy if exists "admins can update province guides" on public.province_guides;
drop policy if exists "admins can delete province guides" on public.province_guides;
drop policy if exists "admins can manage province guides" on public.province_guides;
create policy "admins can create draft province guides"
  on public.province_guides
  for insert to authenticated
  with check (
    (select private.is_editor_or_admin())
    and (
      (select private.is_admin())
      or exists (select 1 from public.provinces p where p.id = province_guides.province_id and p.publication_status = 'draft')
    )
  );
create policy "admins can update draft province guides"
  on public.province_guides
  for update to authenticated
  using (
    (select private.is_editor_or_admin())
    and (
      (select private.is_admin())
      or exists (select 1 from public.provinces p where p.id = province_guides.province_id and p.publication_status = 'draft')
    )
  )
  with check (
    (select private.is_editor_or_admin())
    and (
      (select private.is_admin())
      or exists (select 1 from public.provinces p where p.id = province_guides.province_id and p.publication_status = 'draft')
    )
  );
create policy "admins can delete province guides"
  on public.province_guides
  for delete to authenticated
  using ((select private.is_admin()));

drop policy if exists "admins can insert place guides" on public.place_guides;
drop policy if exists "admins can update place guides" on public.place_guides;
drop policy if exists "admins can delete place guides" on public.place_guides;
drop policy if exists "admins can manage place guides" on public.place_guides;
create policy "admins can create draft place guides"
  on public.place_guides
  for insert to authenticated
  with check (
    (select private.is_editor_or_admin())
    and (
      (select private.is_admin())
      or exists (select 1 from public.places p where p.id = place_guides.place_id and p.publication_status = 'draft')
    )
  );
create policy "admins can update draft place guides"
  on public.place_guides
  for update to authenticated
  using (
    (select private.is_editor_or_admin())
    and (
      (select private.is_admin())
      or exists (select 1 from public.places p where p.id = place_guides.place_id and p.publication_status = 'draft')
    )
  )
  with check (
    (select private.is_editor_or_admin())
    and (
      (select private.is_admin())
      or exists (select 1 from public.places p where p.id = place_guides.place_id and p.publication_status = 'draft')
    )
  );
create policy "admins can delete place guides"
  on public.place_guides
  for delete to authenticated
  using ((select private.is_admin()));

create or replace function private.validate_place_publish()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.publication_status = 'published' then
    if pg_catalog.btrim(coalesce(new.name_en, '')) = ''
      or pg_catalog.btrim(coalesce(new.name_km, '')) = ''
      or pg_catalog.btrim(coalesce(new.summary_en, '')) = ''
      or pg_catalog.btrim(coalesce(new.summary_km, '')) = ''
      or pg_catalog.btrim(coalesce(new.image_url, '')) = ''
      or pg_catalog.btrim(coalesce(new.image_alt_en, '')) = ''
      or pg_catalog.btrim(coalesce(new.image_alt_km, '')) = '' then
      raise exception using errcode = '23514', message = 'place_publish_requirements_missing';
    end if;
    if pg_catalog.jsonb_array_length(
      case when pg_catalog.jsonb_typeof(new.source_urls) = 'array' then new.source_urls else '[]'::jsonb end
    ) = 0 then
      raise exception using errcode = '23514', message = 'place_publish_source_required';
    end if;
    if not exists (
      select 1 from public.provinces p
      where p.id = new.province_id and p.publication_status = 'published'
    ) then
      raise exception using errcode = '23514', message = 'place_publish_province_unavailable';
    end if;
  end if;
  return new;
end;
$$;

create or replace function private.validate_province_publish()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.publication_status = 'published' then
    if pg_catalog.btrim(coalesce(new.name_en, '')) = ''
      or pg_catalog.btrim(coalesce(new.name_km, '')) = ''
      or pg_catalog.btrim(coalesce(new.banner_image_url, '')) = ''
      or pg_catalog.btrim(coalesce(new.banner_image_alt_en, '')) = ''
      or pg_catalog.btrim(coalesce(new.banner_image_alt_km, '')) = '' then
      raise exception using errcode = '23514', message = 'province_publish_requirements_missing';
    end if;
    if not exists (
      select 1 from public.province_guides g
      where g.province_id = new.id
        and pg_catalog.btrim(coalesce(g.overview_en, '')) <> ''
        and pg_catalog.btrim(coalesce(g.overview_km, '')) <> ''
        and pg_catalog.btrim(coalesce(g.attractions_en, '')) <> ''
        and pg_catalog.btrim(coalesce(g.attractions_km, '')) <> ''
        and pg_catalog.btrim(coalesce(g.stay_guide_en, '')) <> ''
        and pg_catalog.btrim(coalesce(g.stay_guide_km, '')) <> ''
        and pg_catalog.btrim(coalesce(g.food_guide_en, '')) <> ''
        and pg_catalog.btrim(coalesce(g.food_guide_km, '')) <> ''
        and pg_catalog.jsonb_array_length(
          case when pg_catalog.jsonb_typeof(g.source_urls) = 'array' then g.source_urls else '[]'::jsonb end
        ) > 0
    ) then
      raise exception using errcode = '23514', message = 'province_publish_requirements_missing';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists validate_place_publish on public.places;
create trigger validate_place_publish
  before update on public.places
  for each row execute function private.validate_place_publish();

drop trigger if exists validate_province_publish on public.provinces;
create trigger validate_province_publish
  before update on public.provinces
  for each row execute function private.validate_province_publish();

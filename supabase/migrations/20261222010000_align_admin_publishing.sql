-- Bring databases upgraded from either publishing workflow to the same policies.
-- The later draft policies already govern these operations. Parallel permissive
-- policies would let a direct insert skip the draft stage.
drop policy if exists "active staff can create place drafts" on public.places;
drop policy if exists "active staff can update place drafts" on public.places;
drop policy if exists "active staff can insert draft place guides" on public.place_guides;
drop policy if exists "active staff can update draft place guides" on public.place_guides;

-- The invoker functions below use the existing private role checks.
grant usage on schema private to authenticated;
grant usage on sequence public.places_id_seq, public.provinces_id_seq,
  public.place_guides_id_seq, public.province_guides_id_seq to authenticated;

-- Save the place and its guide in one transaction. Status transitions are enforced in the DB.
CREATE OR REPLACE FUNCTION public.admin_save_place(
  p_id bigint, p_payload jsonb, p_guide jsonb, p_save_guide boolean, p_intent text
)
RETURNS text LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, public, private
AS $$
DECLARE
  v_current public.places%ROWTYPE;
  v_place public.places%ROWTYPE;
  v_guide public.place_guides%ROWTYPE;
  v_next_status text;
  v_old_guide_source_urls jsonb;
BEGIN
  IF NOT (SELECT private.is_editor_or_admin()) THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  IF p_intent IS NULL OR p_intent NOT IN ('save', 'draft', 'publish', 'pause') THEN
    RAISE EXCEPTION 'Invalid content action' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO v_current FROM public.places WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Place not found' USING ERRCODE = 'P0002'; END IF;
  IF p_intent IN ('publish', 'pause') AND NOT (SELECT private.is_admin()) THEN
    RAISE EXCEPTION 'Not authorized to change publication state' USING ERRCODE = '42501';
  END IF;

  v_next_status := v_current.publication_status;
  IF p_intent = 'draft' THEN v_next_status := 'draft'; END IF;
  IF p_intent = 'publish' THEN v_next_status := 'published'; END IF;
  IF p_intent = 'pause' THEN v_next_status := 'paused'; END IF;
  IF p_intent = 'save' AND v_current.publication_status IN ('published', 'paused')
     AND NOT (SELECT private.is_admin()) THEN v_next_status := 'draft'; END IF;
  v_place := jsonb_populate_record(
    NULL::public.places,
    COALESCE(p_payload, '{}'::jsonb) || jsonb_build_object('publication_status', v_next_status)
  );

  IF v_place.name_en IS NULL OR btrim(v_place.name_en) = ''
     OR v_place.name_km IS NULL OR btrim(v_place.name_km) = '' THEN
    RAISE EXCEPTION 'Both English and Khmer names are required' USING ERRCODE = '22023';
  END IF;
  IF v_place.slug IS NULL OR v_place.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' THEN
    RAISE EXCEPTION 'Invalid slug' USING ERRCODE = '22023';
  END IF;
  IF v_place.category IS NULL OR v_place.category NOT IN ('history', 'nature', 'beach', 'adventure', 'culture', 'food') THEN
    RAISE EXCEPTION 'Invalid category' USING ERRCODE = '22023';
  END IF;
  IF v_place.listing_type IS NULL OR v_place.listing_type NOT IN ('attraction', 'accommodation', 'restaurant') THEN
    RAISE EXCEPTION 'Invalid listing type' USING ERRCODE = '22023';
  END IF;
  IF v_place.business_type IS NOT NULL AND
     v_place.business_type NOT IN ('hotel', 'guest_house', 'restaurant', 'cafe', 'other') THEN
    RAISE EXCEPTION 'Invalid business type' USING ERRCODE = '22023';
  END IF;
  IF v_place.ticket_usd IS NOT NULL AND v_place.ticket_usd < 0 THEN
    RAISE EXCEPTION 'Ticket price cannot be negative' USING ERRCODE = '22023';
  END IF;
  IF v_place.lat IS NOT NULL AND NOT (v_place.lat BETWEEN -90 AND 90) THEN
    RAISE EXCEPTION 'Latitude is out of range' USING ERRCODE = '22023';
  END IF;
  IF v_place.lng IS NOT NULL AND NOT (v_place.lng BETWEEN -180 AND 180) THEN
    RAISE EXCEPTION 'Longitude is out of range' USING ERRCODE = '22023';
  END IF;
  IF v_place.ticket_url IS NOT NULL AND v_place.ticket_url !~* '^https?://[^/@[:space:]]+([/?#]|$)' THEN
    RAISE EXCEPTION 'Ticket URL must use HTTP or HTTPS' USING ERRCODE = '22023';
  END IF;
  IF v_place.image_url IS NOT NULL AND NOT (
    (left(v_place.image_url, 1) = '/' AND left(v_place.image_url, 2) <> '//' AND v_place.image_url !~ '[[:space:][:cntrl:]]')
    OR v_place.image_url ~* '^https?://[^/@[:space:]]+([/?#]|$)'
  ) THEN RAISE EXCEPTION 'Image URL must be a site path or HTTP(S) URL' USING ERRCODE = '22023'; END IF;
  IF jsonb_typeof(COALESCE(v_place.source_urls, '[]'::jsonb)) <> 'array' THEN
    RAISE EXCEPTION 'Source URLs must be an array' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements_text(COALESCE(v_place.source_urls, '[]'::jsonb)) AS urls(url)
    WHERE url !~* '^https?://[^/@[:space:]]+([/?#]|$)'
  ) THEN RAISE EXCEPTION 'Source URLs must use HTTP or HTTPS' USING ERRCODE = '22023'; END IF;

  UPDATE public.places SET
    name_en = v_place.name_en, name_km = v_place.name_km, slug = v_place.slug,
    province_id = v_place.province_id, listing_type = v_place.listing_type,
    category = v_place.category, business_type = v_place.business_type,
    publication_status = v_next_status, summary_en = v_place.summary_en,
    summary_km = v_place.summary_km, image_url = v_place.image_url,
    image_alt_en = v_place.image_alt_en, image_alt_km = v_place.image_alt_km,
    image_credit = v_place.image_credit,
    ticket_usd = v_place.ticket_usd, ticket_status = v_place.ticket_status,
    ticket_url = v_place.ticket_url, ticket_provider = v_place.ticket_provider,
    open_hours = v_place.open_hours, access_en = v_place.access_en,
    access_km = v_place.access_km, source_urls = COALESCE(v_place.source_urls, '[]'::jsonb),
    lat = v_place.lat, lng = v_place.lng, updated_at = now()
  WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Place update rejected' USING ERRCODE = '42501'; END IF;

  IF COALESCE(p_save_guide, false) THEN
    SELECT source_urls INTO v_old_guide_source_urls FROM public.place_guides WHERE place_id = p_id;
    v_guide := jsonb_populate_record(NULL::public.place_guides,
      COALESCE(p_guide, '{}'::jsonb) || jsonb_build_object('place_id', p_id));
    INSERT INTO public.place_guides AS existing (
      place_id, about_en, about_km, history_en, history_km, highlights_en, highlights_km,
      visit_plan_en, visit_plan_km, tips_en, tips_km, source_urls, updated_at
    ) VALUES (
      p_id, v_guide.about_en, v_guide.about_km, v_guide.history_en, v_guide.history_km,
      v_guide.highlights_en, v_guide.highlights_km, v_guide.visit_plan_en, v_guide.visit_plan_km,
      v_guide.tips_en, v_guide.tips_km, COALESCE(v_guide.source_urls, v_old_guide_source_urls, '[]'::jsonb), now()
    )
    ON CONFLICT (place_id) DO UPDATE SET
      about_en = EXCLUDED.about_en, about_km = EXCLUDED.about_km,
      history_en = EXCLUDED.history_en, history_km = EXCLUDED.history_km,
      highlights_en = EXCLUDED.highlights_en, highlights_km = EXCLUDED.highlights_km,
      visit_plan_en = EXCLUDED.visit_plan_en, visit_plan_km = EXCLUDED.visit_plan_km,
      tips_en = EXCLUDED.tips_en, tips_km = EXCLUDED.tips_km,
      source_urls = COALESCE(v_guide.source_urls, existing.source_urls), updated_at = now();
  END IF;
  RETURN v_next_status;
END;
$$;

-- Save province identity and its guide atomically; preserve legacy story/source fields absent from the form.
CREATE OR REPLACE FUNCTION public.admin_save_province(p_id bigint, p_payload jsonb, p_guide jsonb)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, public, private
AS $$
DECLARE
  v_province public.provinces%ROWTYPE;
  v_current public.provinces%ROWTYPE;
  v_guide public.province_guides%ROWTYPE;
  v_old_story_en text;
  v_old_story_km text;
  v_old_sources jsonb;
BEGIN
  IF NOT (SELECT private.is_editor_or_admin()) THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO v_current FROM public.provinces WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Province not found' USING ERRCODE = 'P0002'; END IF;
  v_province := jsonb_populate_record(v_current, COALESCE(p_payload, '{}'::jsonb));
  IF v_province.publication_status <> 'draft' AND NOT (SELECT private.is_admin()) THEN
    RAISE EXCEPTION 'Only administrators can publish provinces' USING ERRCODE = '42501';
  END IF;
  IF v_province.name_en IS NULL OR btrim(v_province.name_en) = ''
     OR v_province.name_km IS NULL OR btrim(v_province.name_km) = '' THEN
    RAISE EXCEPTION 'Both English and Khmer names are required' USING ERRCODE = '22023';
  END IF;
  IF v_province.banner_image_url IS NOT NULL AND NOT (
    (left(v_province.banner_image_url, 1) = '/' AND left(v_province.banner_image_url, 2) <> '//' AND v_province.banner_image_url !~ '[[:space:][:cntrl:]]')
    OR v_province.banner_image_url ~* '^https?://[^/@[:space:]]+([/?#]|$)'
  ) THEN RAISE EXCEPTION 'Banner image URL must be a site path or HTTP(S) URL' USING ERRCODE = '22023'; END IF;

  -- Editors may write a guide only after its parent becomes a draft.
  IF v_province.publication_status = 'draft' THEN
    UPDATE public.provinces SET name_en = v_province.name_en, name_km = v_province.name_km,
      banner_image_url = v_province.banner_image_url, banner_image_alt_en = v_province.banner_image_alt_en,
      banner_image_alt_km = v_province.banner_image_alt_km, banner_image_credit = v_province.banner_image_credit,
      publication_status = 'draft', updated_at = now() WHERE id = p_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Province update rejected' USING ERRCODE = '42501'; END IF;
  END IF;
  SELECT story_en, story_km, source_urls INTO v_old_story_en, v_old_story_km, v_old_sources
    FROM public.province_guides WHERE province_id = p_id;
  v_guide := jsonb_populate_record(NULL::public.province_guides,
    COALESCE(p_guide, '{}'::jsonb) || jsonb_build_object('province_id', p_id));
  IF jsonb_typeof(COALESCE(v_guide.source_urls, '[]'::jsonb)) <> 'array' THEN
    RAISE EXCEPTION 'Source URLs must be an array' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements_text(COALESCE(v_guide.source_urls, '[]'::jsonb)) AS urls(url)
    WHERE url !~* '^https?://[^/@[:space:]]+([/?#]|$)'
  ) THEN RAISE EXCEPTION 'Source URLs must use HTTP or HTTPS' USING ERRCODE = '22023'; END IF;

  INSERT INTO public.province_guides AS existing (
    province_id, overview_en, overview_km, story_en, story_km, history_en, history_km,
    culture_en, culture_km, travel_en, travel_km, attractions_en, attractions_km,
    stay_guide_en, stay_guide_km, food_guide_en, food_guide_km, source_urls, updated_at
  ) VALUES (
    p_id, COALESCE(v_guide.overview_en, ''), COALESCE(v_guide.overview_km, ''),
    COALESCE(v_guide.story_en, v_old_story_en), COALESCE(v_guide.story_km, v_old_story_km),
    v_guide.history_en, v_guide.history_km, v_guide.culture_en, v_guide.culture_km,
    v_guide.travel_en, v_guide.travel_km, COALESCE(v_guide.attractions_en, ''),
    COALESCE(v_guide.attractions_km, ''), COALESCE(v_guide.stay_guide_en, ''),
    COALESCE(v_guide.stay_guide_km, ''), COALESCE(v_guide.food_guide_en, ''),
    COALESCE(v_guide.food_guide_km, ''), COALESCE(v_guide.source_urls, v_old_sources, '[]'::jsonb), now()
  )
  ON CONFLICT (province_id) DO UPDATE SET
    overview_en = EXCLUDED.overview_en, overview_km = EXCLUDED.overview_km,
    story_en = COALESCE(v_guide.story_en, existing.story_en),
    story_km = COALESCE(v_guide.story_km, existing.story_km),
    history_en = EXCLUDED.history_en, history_km = EXCLUDED.history_km,
    culture_en = EXCLUDED.culture_en, culture_km = EXCLUDED.culture_km,
    travel_en = EXCLUDED.travel_en, travel_km = EXCLUDED.travel_km,
    attractions_en = EXCLUDED.attractions_en, attractions_km = EXCLUDED.attractions_km,
    stay_guide_en = EXCLUDED.stay_guide_en, stay_guide_km = EXCLUDED.stay_guide_km,
    food_guide_en = EXCLUDED.food_guide_en, food_guide_km = EXCLUDED.food_guide_km,
    source_urls = COALESCE(v_guide.source_urls, existing.source_urls),
    updated_at = now();

  -- Publication validation must see the new guide in this same transaction.
  IF v_province.publication_status <> 'draft' THEN
    UPDATE public.provinces SET name_en = v_province.name_en, name_km = v_province.name_km,
      banner_image_url = v_province.banner_image_url, banner_image_alt_en = v_province.banner_image_alt_en,
      banner_image_alt_km = v_province.banner_image_alt_km, banner_image_credit = v_province.banner_image_credit,
      publication_status = v_province.publication_status, updated_at = now() WHERE id = p_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Province update rejected' USING ERRCODE = '42501'; END IF;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_save_place(bigint, jsonb, jsonb, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_save_place(bigint, jsonb, jsonb, boolean, text) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_save_province(bigint, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_save_province(bigint, jsonb, jsonb) TO authenticated;

-- Record the staff change inside the same transaction. Clients cannot insert audit rows.
create or replace function private.audit_admin_user_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is not null then
    insert into public.admin_audit_log (admin_user_id, entity_type, action, changed_fields)
      values (auth.uid(), 'admin_user', 'update_admin_user', '["role","is_active"]'::jsonb);
  end if;
  return new;
end;
$$;
revoke all on function private.audit_admin_user_change() from public, anon, authenticated;
create trigger audit_admin_user_changes after update of role, is_active on public.admin_users
  for each row when (old.role is distinct from new.role or old.is_active is distinct from new.is_active)
  execute function private.audit_admin_user_change();

-- Verify a real upload owned by the caller without modifying Storage's tables.
create or replace function public.record_admin_media_upload(p_filename text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null or not private.is_editor_or_admin() or not exists (
    select 1 from storage.objects
    where bucket_id = 'admin-media' and name = p_filename and owner_id = actor::text
  ) then
    raise exception 'Upload not found' using errcode = '42501';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_filename, 0));
  insert into public.admin_audit_log (admin_user_id, entity_type, action, changed_fields)
    select actor, 'media', 'upload', pg_catalog.jsonb_build_array(p_filename, 'mime_type', 'size')
    where not exists (
      select 1 from public.admin_audit_log where admin_user_id = actor and entity_type = 'media'
      and action = 'upload' and changed_fields->>0 = p_filename
    );
end;
$$;
revoke all on function public.record_admin_media_upload(text) from public, anon;
grant execute on function public.record_admin_media_upload(text) to authenticated;

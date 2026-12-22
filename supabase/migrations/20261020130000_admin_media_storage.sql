insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'admin-media',
  'admin-media',
  true,
  4194304,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "active admins can list media" on storage.objects;
create policy "active admins can list media" on storage.objects
for select to authenticated
using (bucket_id = 'admin-media' and (select private.is_editor_or_admin()));

drop policy if exists "active admins can upload media" on storage.objects;
create policy "active admins can upload media" on storage.objects
for insert to authenticated
with check (bucket_id = 'admin-media' and (select private.is_editor_or_admin()));

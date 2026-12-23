-- Only the address intended for publication belongs here. Never copy auth.users.
create table public.site_contact (
  singleton boolean primary key default true check (singleton),
  email text not null check (
    char_length(email) <= 254
    and char_length(split_part(email, '@', 1)) <= 64
    and email ~ '^[A-Za-z0-9_+-]+([.][A-Za-z0-9_+-]+)*@[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?([.][A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$'
  )
);
alter table public.site_contact enable row level security;
revoke all on public.site_contact from public, anon, authenticated;
grant select on public.site_contact to anon, authenticated;
grant insert (email), update (email) on public.site_contact to authenticated;
create policy "Read published contact" on public.site_contact
  for select to anon, authenticated using (true);
create policy "Set first public address" on public.site_contact
  for insert to authenticated with check ((select private.is_admin()));
create policy "Change public address" on public.site_contact
  for update to authenticated using ((select private.is_admin()))
  with check ((select private.is_admin()));

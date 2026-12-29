-- Pending invitations only. Deleting one revokes the link. Its randomly
-- assigned ID is reserved for a new Auth account, never an existing user.
create table public.staff_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email)) and length(email) <= 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  display_name text not null check (length(btrim(display_name)) between 1 and 100),
  role text not null check (role in ('editor', 'admin')),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  invited_by uuid not null default auth.uid() references public.admin_users(user_id) on delete cascade,
  expires_at timestamptz not null default now() + interval '48 hours'
);
create index staff_invitations_issuer on public.staff_invitations(invited_by);
alter table public.staff_invitations enable row level security;
revoke all on public.staff_invitations from public, anon, authenticated, service_role;
grant select (id, email, display_name, role, expires_at),
  insert (email, display_name, role, token_hash), delete on public.staff_invitations to authenticated;
grant select on public.staff_invitations to service_role;

create policy "verified super admins manage staff invitations"
on public.staff_invitations for all to authenticated
using ((select private.is_admin()) and exists (
  select 1 from public.admin_users
  where user_id = (select auth.uid()) and role = 'super_admin' and is_active
));

-- Only verified super admins need to match staff names to Auth addresses.
create function private.staff_directory()
returns table(user_id uuid, email text, display_name text, role text, is_active boolean, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select a.user_id, u.email::text, a.display_name, a.role, a.is_active, a.created_at
  from public.admin_users a join auth.users u on u.id = a.user_id
  where (select private.is_admin()) and exists (
    select 1 from public.admin_users owner
    where owner.user_id = (select auth.uid()) and owner.role = 'super_admin' and owner.is_active
  ) order by a.created_at
$$;
create function public.staff_directory()
returns table(user_id uuid, email text, display_name text, role text, is_active boolean, created_at timestamptz)
language sql stable security invoker set search_path = ''
as $$ select * from private.staff_directory() $$;
revoke all on function private.staff_directory(), public.staff_directory() from public, anon;
grant execute on function private.staff_directory(), public.staff_directory() to authenticated;

-- Never use an invitation to reset a password or reactivate a disabled account.
create function private.check_staff_invitation()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if not private.is_admin() or not exists (
    select 1 from public.admin_users where user_id = auth.uid()
      and role = 'super_admin' and is_active for share
  ) then
    raise exception using errcode = '42501', message = 'not_authorized';
  end if;
  if exists (select 1 from auth.users where lower(email) = new.email) then
    raise exception using errcode = '23505', message = 'existing_account';
  end if;
  delete from public.staff_invitations where email = new.email and expires_at <= now();
  return new;
end;
$$;
revoke all on function private.check_staff_invitation() from public, anon, authenticated;
create trigger check_staff_invitation before insert on public.staff_invitations
  for each row execute function private.check_staff_invitation();

create function private.cancel_issued_invitations()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.staff_invitations where invited_by = new.user_id;
  return new;
end;
$$;
revoke all on function private.cancel_issued_invitations() from public, anon, authenticated;
create trigger cancel_issued_invitations after update of role, is_active on public.admin_users
  for each row when (old.role = 'super_admin' and (new.role <> 'super_admin' or not new.is_active))
  execute function private.cancel_issued_invitations();

-- Only the invitation function assigns this server-controlled app metadata.
-- Auth can set it at INSERT or in an UPDATE in the same transaction. Consume
-- the invitation and create the membership atomically, including on races
-- with another redemption, revocation or the inviter losing access.
create function private.accept_staff_invitation()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  invitation public.staff_invitations%rowtype;
begin
  if tg_op = 'UPDATE' and old.raw_app_meta_data ->> 'cq_invitation' is not null then
    return new;
  end if;
  delete from public.staff_invitations i
  where i.id = new.id and i.id::text = new.raw_app_meta_data ->> 'cq_invitation'
    and i.email = lower(new.email) and i.expires_at > clock_timestamp()
    and exists (select 1 from public.admin_users u where u.user_id = i.invited_by
      and u.is_active and u.role = 'super_admin')
  returning i.* into invitation;
  if not found then
    raise exception 'invalid_invitation';
  end if;
  insert into public.admin_users (user_id, display_name, role)
  values (new.id, invitation.display_name, invitation.role);
  insert into public.admin_audit_log (admin_user_id, entity_type, action, changed_fields)
  values (invitation.invited_by, 'admin_user', 'invite_accepted', '["role","is_active"]'::jsonb);
  return new;
end;
$$;
revoke all on function private.accept_staff_invitation() from public, anon, authenticated;
create trigger accept_staff_invitation after insert or update of raw_app_meta_data on auth.users
  for each row when (new.raw_app_meta_data ->> 'cq_invitation' is not null)
  execute function private.accept_staff_invitation();

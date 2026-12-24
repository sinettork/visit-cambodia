-- Keep the existing self-read policy for MFA enrollment. Privileged RLS
-- policies (including Storage) require the current signed session to be AAL2.
create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
    and exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid()) and is_active and role in ('super_admin', 'admin')
    );
$$;

create or replace function private.is_editor_or_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
    and exists (
      select 1 from public.admin_users
      where user_id = (select auth.uid()) and is_active and role in ('super_admin', 'admin', 'editor')
    );
$$;

-- This security definer RPC also needs to check assurance before taking the lock.
create or replace function public.update_admin_user(
  p_user_id uuid,
  p_role text,
  p_is_active boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_role text;
  current_is_active boolean;
  active_super_admin_count bigint;
begin
  if not private.is_admin() then
    raise exception using errcode = '42501', message = 'not_authorized';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(20261020, 1);

  if not exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and role = 'super_admin'
      and is_active = true
  ) then
    raise exception using errcode = '42501', message = 'not_authorized';
  end if;

  if p_role is null or p_role not in ('super_admin', 'admin', 'editor') or p_is_active is null then
    raise exception using errcode = '22023', message = 'invalid_role';
  end if;

  if p_user_id = auth.uid() and (p_role <> 'super_admin' or not p_is_active) then
    raise exception using errcode = '22023', message = 'cannot_change_own_access';
  end if;

  select role, is_active
  into current_role, current_is_active
  from public.admin_users
  where user_id = p_user_id
  for update;

  if not found then
    return false;
  end if;

  if current_role = 'super_admin'
    and current_is_active
    and (p_role <> 'super_admin' or not p_is_active) then
    select count(*)
    into active_super_admin_count
    from public.admin_users
    where role = 'super_admin' and is_active = true;

    if active_super_admin_count <= 1 then
      raise exception using errcode = '23514', message = 'last_active_super_admin';
    end if;
  end if;

  update public.admin_users
  set role = p_role,
      is_active = p_is_active,
      updated_at = pg_catalog.now()
  where user_id = p_user_id;

  return true;
end;
$$;

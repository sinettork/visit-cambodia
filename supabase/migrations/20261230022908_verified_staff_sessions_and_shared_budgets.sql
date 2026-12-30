-- Validate the live, factor-bound session as well as the signed AAL claim.
-- Sign-in and initial TOTP enrollment retain the existing own-row read policy.
create or replace function private.live_staff_session()
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
    and exists (
      select 1 from auth.sessions s
      join auth.mfa_factors f on f.id = s.factor_id and f.user_id = s.user_id
      where s.id = nullif((select auth.jwt() ->> 'session_id'), '')::uuid
        and s.user_id = (select auth.uid()) and s.aal = 'aal2'
        and (s.not_after is null or s.not_after > now())
        and f.factor_type = 'totp' and f.status = 'verified'
    );
$$;
revoke all on function private.live_staff_session() from public, anon, authenticated;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select private.live_staff_session() and exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
      and is_active and role in ('super_admin', 'admin')
  );
$$;

create or replace function private.is_editor_or_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select private.live_staff_session() and exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
      and is_active and role in ('super_admin', 'admin', 'editor')
  );
$$;

create or replace function public.staff_session_active()
returns boolean language sql stable security invoker set search_path = ''
as $$ select private.is_editor_or_admin() $$;
revoke all on function public.staff_session_active() from public, anon;
grant execute on function public.staff_session_active() to authenticated;

-- Counters have no links to application records. Only the restricted function
-- below can touch them. Each production host has its own server-only key.
create schema cq_guard;
revoke all on schema cq_guard from public, anon, authenticated;
grant usage on schema cq_guard to anon;
create table cq_guard.keys (
  scope text primary key check (scope in ('public', 'staff')),
  digest bytea not null check (octet_length(digest) = 32)
);
create table cq_guard.counters (
  area text not null,
  subject text not null,
  hits integer not null,
  expires_at timestamptz not null,
  primary key (area, subject)
);
alter table cq_guard.keys enable row level security;
alter table cq_guard.counters enable row level security;
revoke all on cq_guard.keys, cq_guard.counters from public, anon, authenticated;

-- Only an anonymous API client with the correct host capability can invoke
-- this operation. A visitor's session or publishable key alone is insufficient.
-- The empty subject row serializes short updates within each operation.
create function cq_guard.take_budget(p_area text, p_subject text)
returns integer language plpgsql volatile security definer set search_path = ''
as $$
declare
  scope_name text;
  per_subject int;
  per_area int;
  seconds int;
  moment timestamptz;
  deadline timestamptz;
  total int;
  retry int;
  supplied text := current_setting('request.headers', true)::jsonb ->> 'x-cq-budget';
begin
  select v.scope, v.personal, v.overall, v.duration
    into scope_name, per_subject, per_area, seconds
    from (values
      ('search', 'public', 60, 600, 60),
      ('affiliate', 'public', 30, 300, 60),
      ('signin', 'staff', 8, 120, 300),
      ('invite', 'staff', 8, 40, 300),
      ('verify', 'staff', 6, 60, 300),
      ('writer', 'staff', 10, 60, 60)
    ) as v(area, scope, personal, overall, duration) where v.area = p_area;
  if auth.uid() is not null or scope_name is null or supplied is null
    or p_subject is null or p_subject !~ '^[a-f0-9]{64}$'
    or not exists (select 1 from cq_guard.keys k where k.scope = scope_name
      and k.digest = pg_catalog.sha256(pg_catalog.convert_to(supplied, 'UTF8'))) then
    raise insufficient_privilege using message = 'Budget access denied';
  end if;

  insert into cq_guard.counters values (p_area, '', 0, '-infinity')
    on conflict do nothing;
  select hits, expires_at into total, deadline from cq_guard.counters
    where area = p_area and subject = '' for update;
  moment := clock_timestamp();
  if deadline <= moment then
    delete from cq_guard.counters where area = p_area and subject <> '';
    deadline := moment + make_interval(secs => seconds);
    total := 0;
  end if;
  retry := greatest(1, ceil(extract(epoch from deadline - moment))::int);
  if total >= per_area then return -retry; end if;
  insert into cq_guard.counters as c values (p_area, p_subject, 1, deadline)
    on conflict (area, subject) do update set hits = c.hits + 1
      where c.hits < per_subject;
  if not found then return retry; end if;
  update cq_guard.counters set hits = total + 1, expires_at = deadline
    where area = p_area and subject = '';
  return 0;
end;
$$;
revoke all on function cq_guard.take_budget(text,text) from public, authenticated;
grant execute on function cq_guard.take_budget(text,text) to anon;
create function public.claim_request_budget(p_area text, p_subject text)
returns integer language sql volatile security invoker set search_path = ''
as $$ select cq_guard.take_budget(p_area, p_subject) $$;
revoke all on function public.claim_request_budget(text,text) from public, authenticated;
grant execute on function public.claim_request_budget(text,text) to anon;
notify pgrst, 'reload schema';

-- Supabase may grant anon EXECUTE directly as well as through PUBLIC.
-- Keep the existing authenticated grant and the in-function super-admin check.
revoke execute on function public.update_admin_user(uuid, text, boolean) from public, anon;

do $$
begin
  if has_function_privilege('anon', 'public.update_admin_user(uuid,text,boolean)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.update_admin_user(uuid,text,boolean)', 'EXECUTE') then
    raise exception 'Unexpected staff-management function privileges';
  end if;
end;
$$;

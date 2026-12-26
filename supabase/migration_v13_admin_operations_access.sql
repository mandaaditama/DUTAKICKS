-- Lets the separately provisioned admin account see the buyer and seller
-- names attached to orders. Public registration remains buyer/seller only.
create or replace function public.is_dk_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.profiles
    where auth_user_id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_dk_admin() from public, anon;
grant execute on function public.is_dk_admin() to authenticated;

drop policy if exists "Admins read profiles for operations" on public.profiles;
create policy "Admins read profiles for operations"
  on public.profiles for select to authenticated
  using (public.is_dk_admin());

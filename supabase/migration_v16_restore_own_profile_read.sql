-- Restore the authenticated table privilege needed by screens that resolve
-- the signed-in user's own profile row. RLS still limits seller/buyer reads
-- to their own profile; the existing admin policy continues to allow admins
-- to read profiles for order operations.

grant select on table public.profiles to authenticated;

drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile"
  on public.profiles for select to authenticated
  using (auth_user_id = auth.uid());

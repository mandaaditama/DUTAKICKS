-- Private profile photos for authenticated buyer, seller, and admin accounts.

alter table public.profiles
  add column if not exists avatar_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-avatars',
  'profile-avatars',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users read own profile photos" on storage.objects;
create policy "Users read own profile photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users upload own profile photos" on storage.objects;
create policy "Users upload own profile photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users delete own profile photos" on storage.objects;
create policy "Users delete own profile photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create or replace function public.update_profile_avatar(p_avatar_path text)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile_id uuid := public.current_dk_profile_id();
begin
  if v_profile_id is null then
    raise exception 'Profil akun tidak ditemukan.';
  end if;
  if p_avatar_path is not null
    and split_part(p_avatar_path, '/', 1) <> auth.uid()::text then
    raise exception 'Path foto profil tidak valid.';
  end if;

  update public.profiles
  set avatar_path = nullif(trim(p_avatar_path), '')
  where id = v_profile_id;
end;
$$;

revoke all on function public.update_profile_avatar(text) from public, anon;
grant execute on function public.update_profile_avatar(text) to authenticated;

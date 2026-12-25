-- DutaKicks Migration v3: Supabase Auth & Profil Pengguna
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

alter table public.profiles add column if not exists auth_user_id uuid unique;

drop policy if exists "Public insert profiles" on public.profiles;
create policy "Public insert profiles" on public.profiles for insert with check (true);

drop policy if exists "Public update profiles" on public.profiles;
create policy "Public update profiles" on public.profiles for update using (true);

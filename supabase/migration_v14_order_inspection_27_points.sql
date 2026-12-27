-- Persist the admin's 27-point inspection and make it the only way to pass an
-- order through verification. Requires migration_v13_admin_operations_access.sql.

create table if not exists public.order_inspections (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  inspector_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'passed', 'failed')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.order_inspection_points (
  id uuid primary key default gen_random_uuid(),
  inspection_id uuid not null references public.order_inspections(id) on delete cascade,
  point_no smallint not null check (point_no between 1 and 27),
  title text not null,
  result text not null default 'pending'
    check (result in ('pending', 'pass', 'problem')),
  note text,
  photo_path text,
  checked_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (inspection_id, point_no)
);

create index if not exists order_inspection_points_inspection_idx
  on public.order_inspection_points (inspection_id, point_no);

alter table public.order_inspections enable row level security;
alter table public.order_inspection_points enable row level security;

drop policy if exists "Admins read order inspections" on public.order_inspections;
create policy "Admins read order inspections"
  on public.order_inspections for select to authenticated
  using (public.is_dk_admin());

drop policy if exists "Admins read order inspection points" on public.order_inspection_points;
create policy "Admins read order inspection points"
  on public.order_inspection_points for select to authenticated
  using (public.is_dk_admin());

revoke all on public.order_inspections from public, anon, authenticated;
revoke all on public.order_inspection_points from public, anon, authenticated;
grant select on public.order_inspections to authenticated;
grant select on public.order_inspection_points to authenticated;

insert into storage.buckets (id, name, public)
values ('admin-inspection-photos', 'admin-inspection-photos', false)
on conflict (id) do update set public = false;

drop policy if exists "Admins upload inspection photos" on storage.objects;
create policy "Admins upload inspection photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'admin-inspection-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.is_dk_admin()
  );

drop policy if exists "Admins read inspection photos" on storage.objects;
create policy "Admins read inspection photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'admin-inspection-photos'
    and public.is_dk_admin()
  );

drop policy if exists "Admins delete inspection photos" on storage.objects;
create policy "Admins delete inspection photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'admin-inspection-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.is_dk_admin()
  );

create or replace function public.start_order_inspection(p_order uuid)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_order public.orders%rowtype;
  v_inspection_id uuid;
begin
  select * into v_profile
  from public.profiles
  where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'admin' then
    raise exception 'Aksi ini hanya dapat dilakukan admin.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order
  for update;
  if not found or v_order.status <> 'verifying_27_points' then
    raise exception 'Pesanan belum berada pada tahap pemeriksaan 27 titik.';
  end if;

  insert into public.order_inspections (order_id, inspector_id)
  values (p_order, v_profile.id)
  on conflict (order_id) do update
    set inspector_id = case
      when public.order_inspections.status = 'in_progress' then excluded.inspector_id
      else public.order_inspections.inspector_id
    end
  returning id into v_inspection_id;

  insert into public.order_inspection_points (inspection_id, point_no, title)
  values
    (v_inspection_id, 1, 'Model, warna, dan edisi sesuai listing'),
    (v_inspection_id, 2, 'Sepasang sepatu memiliki model dan warna yang cocok'),
    (v_inspection_id, 3, 'Label ukuran pada sepatu kiri sesuai listing'),
    (v_inspection_id, 4, 'Label ukuran pada sepatu kanan sesuai listing'),
    (v_inspection_id, 5, 'SKU atau style code sesuai model'),
    (v_inspection_id, 6, 'Kode produksi sepatu kiri tercatat dan wajar'),
    (v_inspection_id, 7, 'Kode produksi sepatu kanan tercatat dan wajar'),
    (v_inspection_id, 8, 'Bentuk dan simetri upper sesuai model'),
    (v_inspection_id, 9, 'Bahan dan tekstur upper sesuai spesifikasi'),
    (v_inspection_id, 10, 'Bentuk toe box dan perforasi sesuai model'),
    (v_inspection_id, 11, 'Panel kiri dan kanan terpasang dengan presisi'),
    (v_inspection_id, 12, 'Jahitan rapi dan konsisten'),
    (v_inspection_id, 13, 'Sambungan lem tidak menunjukkan cacat atau rekondisi'),
    (v_inspection_id, 14, 'Logo sisi luar dan dalam sesuai referensi'),
    (v_inspection_id, 15, 'Label lidah dan cetakannya sesuai model'),
    (v_inspection_id, 16, 'Label dan cetakan insole sesuai model'),
    (v_inspection_id, 17, 'Bentuk heel counter dan panel tumit sesuai model'),
    (v_inspection_id, 18, 'Jahitan dan logo bagian tumit sesuai model'),
    (v_inspection_id, 19, 'Lining bagian dalam rapi dan sesuai bahan'),
    (v_inspection_id, 20, 'Tali, eyelet, dan aksesori sepatu sesuai model'),
    (v_inspection_id, 21, 'Midsole, warna, dan finishing sesuai model'),
    (v_inspection_id, 22, 'Pola serta material outsole sesuai model'),
    (v_inspection_id, 23, 'Cetakan ukuran dan merek pada outsole sesuai'),
    (v_inspection_id, 24, 'Kondisi fisik sesuai kategori kondisi pada listing'),
    (v_inspection_id, 25, 'Tidak ada noda, bau, atau kerusakan yang tidak diungkap'),
    (v_inspection_id, 26, 'Pemeriksaan UV tidak menunjukkan tanda mencurigakan'),
    (v_inspection_id, 27, 'Kardus, label SKU/ukuran, dan kelengkapan sesuai listing')
  on conflict (inspection_id, point_no) do nothing;

  return v_inspection_id;
end;
$$;

create or replace function public.save_order_inspection_point(
  p_order uuid,
  p_point_no smallint,
  p_result text,
  p_note text default null,
  p_photo_path text default null
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_inspection public.order_inspections%rowtype;
begin
  select * into v_profile
  from public.profiles
  where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'admin' then
    raise exception 'Aksi ini hanya dapat dilakukan admin.';
  end if;
  if p_result is null or p_result not in ('pending', 'pass', 'problem') then
    raise exception 'Hasil pemeriksaan tidak valid.';
  end if;
  if p_result = 'problem' and nullif(trim(coalesce(p_note, '')), '') is null then
    raise exception 'Catatan wajib diisi jika titik pemeriksaan bermasalah.';
  end if;
  if p_photo_path is not null and split_part(p_photo_path, '/', 1) <> auth.uid()::text then
    raise exception 'Lokasi foto pemeriksaan tidak valid.';
  end if;

  select i.* into v_inspection
  from public.order_inspections i
  join public.orders o on o.id = i.order_id
  where i.order_id = p_order
    and i.status = 'in_progress'
    and o.status = 'verifying_27_points'
  for update of i;
  if not found then
    raise exception 'Pemeriksaan aktif untuk pesanan ini tidak ditemukan.';
  end if;

  update public.order_inspection_points
  set result = p_result,
      note = nullif(trim(coalesce(p_note, '')), ''),
      photo_path = coalesce(p_photo_path, photo_path),
      checked_at = case when p_result = 'pending' then null else now() end,
      updated_at = now()
  where inspection_id = v_inspection.id
    and point_no = p_point_no;
  if not found then
    raise exception 'Titik pemeriksaan tidak ditemukan.';
  end if;

  update public.order_inspections
  set updated_at = now()
  where id = v_inspection.id;
end;
$$;

create or replace function public.complete_order_inspection(
  p_order uuid,
  p_decision text
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_order public.orders%rowtype;
  v_inspection public.order_inspections%rowtype;
  v_total integer;
  v_passed integer;
  v_problems integer;
begin
  select * into v_profile
  from public.profiles
  where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'admin' then
    raise exception 'Aksi ini hanya dapat dilakukan admin.';
  end if;
  if p_decision not in ('pass', 'fail') then
    raise exception 'Keputusan pemeriksaan tidak valid.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order
  for update;
  if not found or v_order.status <> 'verifying_27_points' then
    raise exception 'Pesanan tidak berada pada tahap pemeriksaan.';
  end if;

  select * into v_inspection
  from public.order_inspections
  where order_id = p_order and status = 'in_progress'
  for update;
  if not found then
    raise exception 'Mulai pemeriksaan 27 titik terlebih dahulu.';
  end if;

  select count(*), count(*) filter (where result = 'pass'),
         count(*) filter (where result = 'problem')
  into v_total, v_passed, v_problems
  from public.order_inspection_points
  where inspection_id = v_inspection.id;

  if v_total <> 27 then
    raise exception 'Checklist harus memiliki tepat 27 titik pemeriksaan.';
  end if;
  if exists (
    select 1 from public.order_inspection_points
    where inspection_id = v_inspection.id and result = 'pending'
  ) then
    raise exception 'Tandai seluruh 27 titik sebelum menyelesaikan pemeriksaan.';
  end if;

  if p_decision = 'pass' then
    if v_passed <> 27 or v_problems <> 0 then
      raise exception 'Barang hanya dapat diloloskan jika semua 27 titik lolos.';
    end if;
    update public.order_inspections
    set status = 'passed', completed_at = now(), updated_at = now()
    where id = v_inspection.id;
    update public.orders
    set status = 'verified_in_transit', verification_progress = 27, updated_at = now()
    where id = p_order;
  else
    if v_problems = 0 then
      raise exception 'Tandai minimal satu titik bermasalah untuk menolak barang.';
    end if;
    update public.order_inspections
    set status = 'failed', completed_at = now(), updated_at = now()
    where id = v_inspection.id;
    update public.orders
    set status = 'cancelled', escrow_status = 'refunded', updated_at = now()
    where id = p_order;
    if v_order.listing_id is not null then
      update public.dk_listings
      set status = 'available', updated_at = now()
      where id = v_order.listing_id;
      update public.bids
      set status = 'rejected'
      where listing_id = v_order.listing_id
        and buyer_id = v_order.buyer_id
        and status = 'accepted';
    end if;
  end if;
end;
$$;

-- Keep the legacy transition RPC from bypassing the point-by-point checklist.
create or replace function public.lanjut(p_order uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_order public.orders%rowtype;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found then
    raise exception 'Profil akun tidak ditemukan.';
  end if;
  select * into v_order from public.orders where id = p_order for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;

  if v_profile.role = 'seller'
    and v_order.seller_id = v_profile.id
    and v_order.status = 'bid_accepted' then
    update public.orders set status = 'shipping_to_hub', updated_at = now() where id = p_order;
  elsif v_profile.role = 'admin' and v_order.status = 'shipping_to_hub' then
    update public.orders set status = 'verifying_27_points', updated_at = now() where id = p_order;
  elsif v_profile.role = 'admin' and v_order.status = 'verifying_27_points' then
    raise exception 'Selesaikan checklist 27 titik sebelum meloloskan barang.';
  elsif v_profile.role = 'buyer'
    and v_order.buyer_id = v_profile.id
    and v_order.status = 'verified_in_transit' then
    update public.orders
    set status = 'completed', escrow_status = 'released', updated_at = now()
    where id = p_order;
    if v_order.listing_id is not null then
      update public.dk_listings set status = 'sold', updated_at = now()
      where id = v_order.listing_id;
    end if;
  else
    raise exception 'Aksi ini tidak diizinkan untuk status atau peran akun.';
  end if;
end;
$$;

revoke all on function public.start_order_inspection(uuid) from public, anon;
revoke all on function public.save_order_inspection_point(uuid, smallint, text, text, text) from public, anon;
revoke all on function public.complete_order_inspection(uuid, text) from public, anon;
revoke all on function public.lanjut(uuid) from public, anon;
revoke all on function public.tolak(uuid) from public, anon, authenticated;
grant execute on function public.start_order_inspection(uuid) to authenticated;
grant execute on function public.save_order_inspection_point(uuid, smallint, text, text, text) to authenticated;
grant execute on function public.complete_order_inspection(uuid, text) to authenticated;
grant execute on function public.lanjut(uuid) to authenticated;

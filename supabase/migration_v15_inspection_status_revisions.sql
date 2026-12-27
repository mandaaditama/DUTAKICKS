-- Allow admins to change an inspection point's result immediately.
-- Problem notes remain required before an inspection can be rejected/refunded.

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
    if exists (
      select 1 from public.order_inspection_points
      where inspection_id = v_inspection.id
        and result = 'problem'
        and nullif(trim(coalesce(note, '')), '') is null
    ) then
      raise exception 'Isi catatan untuk semua titik bermasalah sebelum menolak barang.';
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

revoke all on function public.save_order_inspection_point(uuid, smallint, text, text, text) from public, anon;
revoke all on function public.complete_order_inspection(uuid, text) from public, anon;
grant execute on function public.save_order_inspection_point(uuid, smallint, text, text, text) to authenticated;
grant execute on function public.complete_order_inspection(uuid, text) to authenticated;

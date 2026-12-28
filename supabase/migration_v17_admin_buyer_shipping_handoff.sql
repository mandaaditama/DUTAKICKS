-- Separate successful authentication from actual handoff to the buyer courier.

alter table public.orders
  drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check check (
    status in (
      'bid_accepted',
      'shipping_to_hub',
      'verifying_27_points',
      'verified_ready_to_ship',
      'verified_in_transit',
      'completed',
      'cancelled'
    )
  );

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
    set status = 'verified_ready_to_ship', verification_progress = 27, updated_at = now()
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

create or replace function public.mark_order_shipped_to_buyer(
  p_order uuid,
  p_courier_name text,
  p_tracking_number text
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_order public.orders%rowtype;
  v_courier text := nullif(trim(coalesce(p_courier_name, '')), '');
  v_tracking text := nullif(trim(coalesce(p_tracking_number, '')), '');
begin
  select * into v_profile
  from public.profiles
  where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'admin' then
    raise exception 'Aksi ini hanya dapat dilakukan admin.';
  end if;
  if v_courier is null or v_tracking is null then
    raise exception 'Nama kurir dan nomor resi wajib diisi.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order
  for update;
  if not found or v_order.status <> 'verified_ready_to_ship' then
    raise exception 'Pesanan belum lolos pemeriksaan atau sudah diproses untuk pengiriman.';
  end if;

  update public.orders
  set status = 'verified_in_transit',
      courier_name = v_courier,
      tracking_number = v_tracking,
      updated_at = now()
  where id = p_order;
end;
$$;

revoke all on function public.complete_order_inspection(uuid, text) from public, anon;
revoke all on function public.mark_order_shipped_to_buyer(uuid, text, text) from public, anon;
grant execute on function public.complete_order_inspection(uuid, text) to authenticated;
grant execute on function public.mark_order_shipped_to_buyer(uuid, text, text) to authenticated;

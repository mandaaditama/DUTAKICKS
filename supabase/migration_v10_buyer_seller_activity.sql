create or replace function public.create_listing_offer(
  p_listing uuid,
  p_amount bigint,
  p_validity_days integer,
  p_payment_method text default 'BCA Virtual Account'
)
returns public.bids
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_listing public.dk_listings%rowtype;
  v_bid public.bids%rowtype;
  v_bid_code text;
  v_shipping bigint := 25000;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'buyer' then
    raise exception 'Akun pembeli diperlukan untuk mengajukan tawaran.';
  end if;
  select * into v_listing from public.dk_listings where id = p_listing for update;
  if not found or v_listing.status <> 'available' then
    raise exception 'Listing sudah tidak tersedia.';
  end if;
  if v_listing.seller_id is null then
    raise exception 'Listing tidak memiliki penjual yang valid.';
  end if;
  if v_listing.seller_id = v_profile.id then
    raise exception 'Penjual tidak dapat menawar listing miliknya sendiri.';
  end if;
  if p_amount <= 0 or p_amount >= v_listing.price then
    raise exception 'Tawaran harus lebih tinggi dari nol dan di bawah harga penjual.';
  end if;
  if p_validity_days not in (1, 3, 7, 14, 30) then
    raise exception 'Masa berlaku tawaran tidak valid.';
  end if;

  v_bid_code := '#BID-DK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into public.bids (
    bid_code, listing_id, sneaker_id, buyer_id, eu_size, amount,
    validity_days, expires_at, payment_method, handling_fee, shipping_fee,
    total_amount, status
  )
  values (
    v_bid_code, v_listing.id, v_listing.sneaker_id, v_profile.id, v_listing.eu_size, p_amount,
    p_validity_days, now() + make_interval(days => p_validity_days),
    coalesce(p_payment_method, 'BCA Virtual Account'), 0, v_shipping,
    p_amount + v_shipping, 'active'
  )
  returning * into v_bid;
  return v_bid;
end;
$$;

create or replace function public.beli(p_listing uuid)
returns public.orders
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_listing public.dk_listings%rowtype;
  v_order public.orders%rowtype;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'buyer' then
    raise exception 'Akun pembeli diperlukan untuk membeli listing.';
  end if;
  select * into v_listing from public.dk_listings where id = p_listing for update;
  if not found or v_listing.status <> 'available' then
    raise exception 'Listing sudah tidak tersedia.';
  end if;
  if v_listing.seller_id is null then
    raise exception 'Listing tidak memiliki penjual yang valid.';
  end if;
  if v_listing.seller_id = v_profile.id then
    raise exception 'Penjual tidak dapat membeli listing miliknya sendiri.';
  end if;

  insert into public.orders (
    order_code, listing_id, sneaker_id, buyer_id, seller_id,
    eu_size, us_size, price, status, escrow_status
  )
  values (
    '#ORD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
    v_listing.id, v_listing.sneaker_id, v_profile.id, v_listing.seller_id,
    v_listing.eu_size, v_listing.us_size, v_listing.price, 'bid_accepted', 'locked'
  )
  returning * into v_order;

  update public.dk_listings
  set status = 'reserved', updated_at = now()
  where id = v_listing.id;
  update public.bids set status = 'rejected'
  where listing_id = v_listing.id and status = 'active';
  return v_order;
end;
$$;

create or replace function public.accept_listing_offer(p_bid uuid)
returns public.orders
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_bid public.bids%rowtype;
  v_listing public.dk_listings%rowtype;
  v_order public.orders%rowtype;
  v_listing_id uuid;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'seller' then
    raise exception 'Akun penjual diperlukan untuk menerima tawaran.';
  end if;
  select listing_id into v_listing_id from public.bids where id = p_bid;
  if not found or v_listing_id is null then
    raise exception 'Tawaran sudah tidak aktif.';
  end if;
  select * into v_listing from public.dk_listings where id = v_listing_id for update;
  if not found or v_listing.seller_id is null
    or v_listing.seller_id <> v_profile.id
    or v_listing.status <> 'available' then
    raise exception 'Tawaran ini bukan untuk listing aktif milik Anda.';
  end if;
  select * into v_bid from public.bids where id = p_bid for update;
  if not found or v_bid.status <> 'active' or v_bid.listing_id <> v_listing.id then
    raise exception 'Tawaran sudah tidak aktif.';
  end if;

  update public.bids set status = 'accepted' where id = v_bid.id;
  update public.bids set status = 'rejected'
  where listing_id = v_listing.id and id <> v_bid.id and status = 'active';

  insert into public.orders (
    order_code, listing_id, sneaker_id, buyer_id, seller_id,
    eu_size, us_size, price, status, escrow_status
  )
  values (
    '#ORD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
    v_listing.id, v_listing.sneaker_id, v_bid.buyer_id, v_listing.seller_id,
    v_listing.eu_size, v_listing.us_size, v_bid.amount, 'bid_accepted', 'locked'
  )
  returning * into v_order;

  update public.dk_listings
  set status = 'reserved', updated_at = now()
  where id = v_listing.id;
  return v_order;
end;
$$;

create or replace function public.reject_listing_offer(p_bid uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'seller' then
    raise exception 'Akun penjual diperlukan untuk menolak tawaran.';
  end if;
  update public.bids b
  set status = 'rejected'
  from public.dk_listings l
  where b.id = p_bid
    and b.listing_id = l.id
    and b.status = 'active'
    and l.seller_id = v_profile.id;
  if not found then
    raise exception 'Tawaran tidak ditemukan atau sudah dijawab.';
  end if;
end;
$$;

revoke all on function public.create_listing_offer(uuid, bigint, integer, text) from public, anon;
revoke all on function public.beli(uuid) from public, anon;
revoke all on function public.accept_listing_offer(uuid) from public, anon;
revoke all on function public.reject_listing_offer(uuid) from public, anon;
grant execute on function public.create_listing_offer(uuid, bigint, integer, text) to authenticated;
grant execute on function public.beli(uuid) to authenticated;
grant execute on function public.accept_listing_offer(uuid) to authenticated;
grant execute on function public.reject_listing_offer(uuid) to authenticated;

do $$
declare
  v_table text;
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    raise exception 'Publication supabase_realtime tidak ditemukan.';
  end if;

  foreach v_table in array array['bids', 'orders', 'dk_listings'] loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = v_table
    ) then
      execute format('alter publication supabase_realtime add table public.%I', v_table);
    end if;
  end loop;
end;
$$;

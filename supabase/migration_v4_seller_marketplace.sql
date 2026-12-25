-- Run after schema.sql and migration_v3_auth.sql.
-- Seller marketplace flow: listings, offers, and role-aware order transitions.

alter table public.profiles
  add column if not exists auth_user_id uuid unique;

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('buyer', 'seller', 'admin'));

drop policy if exists "Public insert profiles" on public.profiles;
drop policy if exists "Public update profiles" on public.profiles;
drop policy if exists "Public read profiles" on public.profiles;
drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile"
  on public.profiles for select
  using (auth_user_id = auth.uid());
revoke insert, update, delete on public.profiles from PUBLIC, anon, authenticated;
revoke select on public.profiles from PUBLIC, anon;
grant select on public.profiles to authenticated;

create or replace function public.handle_new_marketplace_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_role text;
  v_username text;
begin
  v_role := case
    when new.raw_user_meta_data->>'role' = 'seller' then 'seller'
    else 'buyer'
  end;
  v_username := coalesce(
    nullif(new.raw_user_meta_data->>'username', ''),
    '@' || split_part(coalesce(new.email, 'member'), '@', 1)
  );
  if exists (select 1 from public.profiles p where p.username = v_username) then
    v_username := v_username || '_' || substr(new.id::text, 1, 6);
  end if;

  insert into public.profiles (auth_user_id, username, full_name, role)
  values (
    new.id,
    v_username,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), 'Member DutaKicks'),
    v_role
  )
  on conflict (auth_user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_marketplace on auth.users;
create trigger on_auth_user_created_marketplace
  after insert on auth.users
  for each row execute procedure public.handle_new_marketplace_user();

insert into public.profiles (auth_user_id, username, full_name, role)
select
  u.id,
  case
    when exists (
      select 1 from public.profiles p
      where p.username = coalesce(
        nullif(u.raw_user_meta_data->>'username', ''),
        '@' || split_part(coalesce(u.email, 'member'), '@', 1)
      )
    ) or exists (
      select 1 from auth.users prior_user
      where prior_user.id < u.id
        and coalesce(
          nullif(prior_user.raw_user_meta_data->>'username', ''),
          '@' || split_part(coalesce(prior_user.email, 'member'), '@', 1)
        ) = coalesce(
          nullif(u.raw_user_meta_data->>'username', ''),
          '@' || split_part(coalesce(u.email, 'member'), '@', 1)
        )
    )
      then coalesce(
        nullif(u.raw_user_meta_data->>'username', ''),
        '@' || split_part(coalesce(u.email, 'member'), '@', 1)
      ) || '_' || substr(u.id::text, 1, 6)
    else coalesce(
      nullif(u.raw_user_meta_data->>'username', ''),
      '@' || split_part(coalesce(u.email, 'member'), '@', 1)
    )
  end,
  coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), 'Member DutaKicks'),
  case when u.raw_user_meta_data->>'role' = 'seller' then 'seller' else 'buyer' end
from auth.users u
where not exists (
  select 1 from public.profiles p where p.auth_user_id = u.id
)
on conflict (auth_user_id) do nothing;

create or replace function public.current_dk_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.id
  from public.profiles p
  where p.auth_user_id = auth.uid()
  limit 1
$$;

create or replace function public.update_profile(
  p_full_name text,
  p_username text,
  p_bank_name text,
  p_bank_account text,
  p_bank_holder text
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile_id uuid;
begin
  v_profile_id := public.current_dk_profile_id();
  if v_profile_id is null then
    raise exception 'Profil akun tidak ditemukan.';
  end if;
  if nullif(trim(p_full_name), '') is null or nullif(trim(p_username), '') is null then
    raise exception 'Nama dan username wajib diisi.';
  end if;

  update public.profiles
  set full_name = trim(p_full_name),
      username = trim(p_username),
      bank_name = nullif(trim(p_bank_name), ''),
      bank_account = nullif(trim(p_bank_account), ''),
      bank_holder = nullif(trim(p_bank_holder), '')
  where id = v_profile_id;
end;
$$;

create table if not exists public.dk_listings (
  id uuid primary key default uuid_generate_v4(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  sneaker_id uuid not null references public.sneakers(id) on delete restrict,
  eu_size text not null,
  us_size text not null,
  price bigint not null check (price >= 500000),
  status text not null default 'available'
    check (status in ('available', 'reserved', 'sold', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.dk_listings
  add column if not exists seller_id uuid references public.profiles(id) on delete cascade,
  add column if not exists status text not null default 'available',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.bids
  add column if not exists listing_id uuid references public.dk_listings(id) on delete set null;

alter table public.orders
  add column if not exists listing_id uuid references public.dk_listings(id) on delete set null;

create index if not exists dk_listings_available_price_idx
  on public.dk_listings (status, price);
create index if not exists dk_listings_seller_status_idx
  on public.dk_listings (seller_id, status);
create index if not exists bids_listing_status_idx
  on public.bids (listing_id, status);
create index if not exists orders_seller_status_idx
  on public.orders (seller_id, status);

alter table public.dk_listings enable row level security;

drop policy if exists "Read available and own listings" on public.dk_listings;
create policy "Read available and own listings"
  on public.dk_listings for select
  using (
    (status = 'available' and seller_id is not null)
    or seller_id = public.current_dk_profile_id()
  );

drop policy if exists "Read offers for participants" on public.bids;
drop policy if exists "Public all bids" on public.bids;
create policy "Read offers for participants"
  on public.bids for select
  using (
    buyer_id = public.current_dk_profile_id()
    or exists (
      select 1
      from public.dk_listings l
      where l.id = bids.listing_id
        and l.seller_id = public.current_dk_profile_id()
    )
    or exists (
      select 1
      from public.profiles p
      where p.auth_user_id = auth.uid() and p.role = 'admin'
    )
  );

drop policy if exists "Read own or admin orders" on public.orders;
drop policy if exists "Update own or admin orders" on public.orders;
drop policy if exists "Public all orders" on public.orders;
create policy "Read own or admin orders"
  on public.orders for select
  using (
    buyer_id = public.current_dk_profile_id()
    or seller_id = public.current_dk_profile_id()
    or exists (
      select 1 from public.profiles p
      where p.auth_user_id = auth.uid() and p.role = 'admin'
    )
  );

grant select on public.dk_listings to anon, authenticated;
grant select on public.bids to authenticated;
revoke update on public.orders from PUBLIC, anon, authenticated;
grant select on public.orders to authenticated;

create or replace function public.create_listing(
  p_sneaker uuid,
  p_eu_size text,
  p_price bigint
)
returns public.dk_listings
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_us_size text;
  v_listing public.dk_listings%rowtype;
begin
  select * into v_profile
  from public.profiles
  where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'seller' then
    raise exception 'Akun penjual diperlukan untuk memasang listing.';
  end if;
  if p_price < 500000 then
    raise exception 'Harga minimum listing adalah Rp 500.000.';
  end if;

  select ss.us_size into v_us_size
  from public.sneaker_sizes ss
  where ss.sneaker_id = p_sneaker and ss.eu_size = p_eu_size;
  if not found then
    raise exception 'Ukuran tersebut tidak tersedia untuk sepatu ini.';
  end if;

  insert into public.dk_listings (seller_id, sneaker_id, eu_size, us_size, price)
  values (v_profile.id, p_sneaker, p_eu_size, v_us_size, p_price)
  returning * into v_listing;
  return v_listing;
end;
$$;

create or replace function public.update_listing(
  p_listing uuid,
  p_eu_size text,
  p_price bigint
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_listing public.dk_listings%rowtype;
  v_us_size text;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'seller' then
    raise exception 'Akun penjual diperlukan untuk mengubah listing.';
  end if;
  select * into v_listing
  from public.dk_listings
  where id = p_listing
  for update;
  if not found or v_listing.seller_id is null
    or v_listing.seller_id <> v_profile.id
    or v_listing.status <> 'available' then
    raise exception 'Listing tidak ditemukan atau tidak dapat diubah.';
  end if;
  if p_price < 500000 then
    raise exception 'Harga minimum listing adalah Rp 500.000.';
  end if;

  select ss.us_size into v_us_size
  from public.sneaker_sizes ss
  where ss.sneaker_id = v_listing.sneaker_id and ss.eu_size = p_eu_size;
  if not found then
    raise exception 'Ukuran tersebut tidak tersedia untuk sepatu ini.';
  end if;

  update public.dk_listings
  set eu_size = p_eu_size, us_size = v_us_size, price = p_price, updated_at = now()
  where id = p_listing;

  update public.bids
  set status = 'rejected'
  where listing_id = p_listing and status = 'active';
end;
$$;

create or replace function public.withdraw_listing(p_listing uuid)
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
    raise exception 'Akun penjual diperlukan untuk menghapus listing.';
  end if;
  update public.dk_listings
  set status = 'withdrawn', updated_at = now()
  where id = p_listing and seller_id = v_profile.id and status = 'available';
  if not found then
    raise exception 'Listing tidak ditemukan atau sudah terjual.';
  end if;

  update public.bids
  set status = 'rejected'
  where listing_id = p_listing and status = 'active';
end;
$$;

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

  v_bid_code := '#BID-DK-' || upper(substr(replace(uuid_generate_v4()::text, '-', ''), 1, 10));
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

drop function if exists public.beli(uuid);
create function public.beli(p_listing uuid)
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
    '#ORD-' || upper(substr(replace(uuid_generate_v4()::text, '-', ''), 1, 10)),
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
    '#ORD-' || upper(substr(replace(uuid_generate_v4()::text, '-', ''), 1, 10)),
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
    update public.orders
    set status = 'verified_in_transit', verification_progress = 27, updated_at = now()
    where id = p_order;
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

create or replace function public.tolak(p_order uuid)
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
  if not found or v_profile.role <> 'admin' then
    raise exception 'Aksi ini hanya dapat dilakukan admin.';
  end if;
  select * into v_order from public.orders where id = p_order for update;
  if not found or v_order.status <> 'verifying_27_points' then
    raise exception 'Pesanan tidak berada dalam tahap verifikasi.';
  end if;

  update public.orders
  set status = 'cancelled', escrow_status = 'refunded', updated_at = now()
  where id = p_order;
  if v_order.listing_id is not null then
    update public.dk_listings set status = 'available', updated_at = now()
    where id = v_order.listing_id;
  end if;
end;
$$;

create or replace function public.hapus_akun()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_auth_user_id uuid := auth.uid();
begin
  if v_auth_user_id is null then
    raise exception 'Anda harus login untuk menghapus akun.';
  end if;

  delete from public.profiles where auth_user_id = v_auth_user_id;
  delete from auth.users where id = v_auth_user_id;
end;
$$;

revoke all on function public.current_dk_profile_id() from public;
grant execute on function public.current_dk_profile_id() to anon, authenticated;
revoke all on function public.handle_new_marketplace_user() from public;
revoke all on function public.update_profile(text, text, text, text, text) from public;
revoke all on function public.create_listing(uuid, text, bigint) from public;
revoke all on function public.update_listing(uuid, text, bigint) from public;
revoke all on function public.withdraw_listing(uuid) from public;
revoke all on function public.create_listing_offer(uuid, bigint, integer, text) from public;
revoke all on function public.beli(uuid) from public;
revoke all on function public.accept_listing_offer(uuid) from public;
revoke all on function public.reject_listing_offer(uuid) from public;
revoke all on function public.lanjut(uuid) from public;
revoke all on function public.tolak(uuid) from public;
revoke all on function public.hapus_akun() from public;

grant execute on function public.create_listing(uuid, text, bigint) to authenticated;
grant execute on function public.update_profile(text, text, text, text, text) to authenticated;
grant execute on function public.update_listing(uuid, text, bigint) to authenticated;
grant execute on function public.withdraw_listing(uuid) to authenticated;
grant execute on function public.create_listing_offer(uuid, bigint, integer, text) to authenticated;
grant execute on function public.beli(uuid) to authenticated;
grant execute on function public.accept_listing_offer(uuid) to authenticated;
grant execute on function public.reject_listing_offer(uuid) to authenticated;
grant execute on function public.lanjut(uuid) to authenticated;
grant execute on function public.tolak(uuid) to authenticated;
grant execute on function public.hapus_akun() to authenticated;

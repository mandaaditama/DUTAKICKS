-- Buyer profile data, account notifications, and durable review experience points.

create table if not exists public.buyer_addresses (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Rumah',
  recipient_name text not null,
  phone text not null,
  address_line text not null,
  city text not null,
  province text not null,
  postal_code text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists buyer_addresses_profile_idx
  on public.buyer_addresses (profile_id, is_default desc, created_at desc);
create unique index if not exists buyer_addresses_one_default_idx
  on public.buyer_addresses (profile_id) where is_default;

alter table public.buyer_addresses enable row level security;
drop policy if exists "Buyers manage own addresses" on public.buyer_addresses;
create policy "Buyers manage own addresses"
  on public.buyer_addresses for all to authenticated
  using (
    profile_id = public.current_dk_profile_id()
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.role = 'buyer'
    )
  )
  with check (
    profile_id = public.current_dk_profile_id()
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.role = 'buyer'
    )
  );
grant select on public.buyer_addresses to authenticated;
revoke all on public.buyer_addresses from public, anon;

alter table public.orders
  add column if not exists payment_method text not null default 'BCA Virtual Account',
  add column if not exists shipping_address_id uuid references public.buyer_addresses(id) on delete set null,
  add column if not exists shipping_address_label text,
  add column if not exists shipping_recipient_name text,
  add column if not exists shipping_phone text,
  add column if not exists shipping_address_line text,
  add column if not exists shipping_city text,
  add column if not exists shipping_province text,
  add column if not exists shipping_postal_code text;

create or replace function public.attach_default_buyer_address_to_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_offer_payment_method text;
begin
  if new.listing_id is not null and new.buyer_id is not null then
    select b.payment_method into v_offer_payment_method
    from public.bids b
    where b.listing_id = new.listing_id
      and b.buyer_id = new.buyer_id
      and b.status = 'accepted'
    order by b.created_at desc
    limit 1;
    if v_offer_payment_method is not null then
      new.payment_method := v_offer_payment_method;
    end if;
  end if;

  if new.shipping_address_id is null and new.buyer_id is not null then
    select a.id, a.label, a.recipient_name, a.phone, a.address_line, a.city, a.province, a.postal_code
    into new.shipping_address_id, new.shipping_address_label, new.shipping_recipient_name,
      new.shipping_phone, new.shipping_address_line, new.shipping_city, new.shipping_province,
      new.shipping_postal_code
    from public.buyer_addresses a
    where a.profile_id = new.buyer_id and a.is_default
    order by a.updated_at desc
    limit 1;
  elsif new.shipping_address_id is not null then
    select a.label, a.recipient_name, a.phone, a.address_line, a.city, a.province, a.postal_code
    into new.shipping_address_label, new.shipping_recipient_name, new.shipping_phone,
      new.shipping_address_line, new.shipping_city, new.shipping_province, new.shipping_postal_code
    from public.buyer_addresses a
    where a.id = new.shipping_address_id and a.profile_id = new.buyer_id;
    if not found then
      raise exception 'Alamat pengiriman tidak dimiliki pembeli pesanan.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists attach_default_buyer_address on public.orders;
create trigger attach_default_buyer_address
  before insert on public.orders
  for each row execute function public.attach_default_buyer_address_to_order();

create or replace function public.beli_dengan_metode(
  p_listing uuid,
  p_payment_method text
)
returns public.orders
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_listing public.dk_listings%rowtype;
  v_order public.orders%rowtype;
  v_method text := nullif(trim(coalesce(p_payment_method, '')), '');
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'buyer' then
    raise exception 'Akun pembeli diperlukan untuk membeli listing.';
  end if;
  if v_method is null or v_method not in (
    'BCA Virtual Account', 'Mandiri Virtual Account', 'BNI Virtual Account',
    'BRI Virtual Account', 'BSI Virtual Account', 'CIMB Niaga Virtual Account',
    'Permata Virtual Account', 'Danamon Virtual Account', 'BTN Virtual Account',
    'GoPay', 'OVO', 'DANA', 'ShopeePay'
  ) then
    raise exception 'Metode pembayaran tidak valid.';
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
    order_code, listing_id, sneaker_id, buyer_id, seller_id, eu_size, us_size,
    price, status, escrow_status, payment_method
  ) values (
    '#ORD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
    v_listing.id, v_listing.sneaker_id, v_profile.id, v_listing.seller_id,
    v_listing.eu_size, v_listing.us_size, v_listing.price, 'bid_accepted', 'locked', v_method
  ) returning * into v_order;

  update public.dk_listings set status = 'reserved', updated_at = now() where id = v_listing.id;
  update public.bids set status = 'rejected'
  where listing_id = v_listing.id and status = 'active';
  return v_order;
end;
$$;

create or replace function public.save_buyer_address(
  p_id uuid,
  p_label text,
  p_recipient_name text,
  p_phone text,
  p_address_line text,
  p_city text,
  p_province text,
  p_postal_code text,
  p_is_default boolean
)
returns public.buyer_addresses
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_address public.buyer_addresses%rowtype;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'buyer' then
    raise exception 'Akun pembeli diperlukan untuk mengelola alamat.';
  end if;
  if nullif(trim(p_recipient_name), '') is null
    or nullif(trim(p_phone), '') is null
    or nullif(trim(p_address_line), '') is null
    or nullif(trim(p_city), '') is null
    or nullif(trim(p_province), '') is null
    or nullif(trim(p_postal_code), '') is null then
    raise exception 'Lengkapi nama penerima, telepon, alamat, kota, provinsi, dan kode pos.';
  end if;

  if coalesce(p_is_default, false) then
    update public.buyer_addresses
    set is_default = false, updated_at = now()
    where profile_id = v_profile.id and is_default;
  end if;

  if p_id is null then
    insert into public.buyer_addresses (
      profile_id, label, recipient_name, phone, address_line,
      city, province, postal_code, is_default
    ) values (
      v_profile.id, coalesce(nullif(trim(p_label), ''), 'Alamat'), trim(p_recipient_name), trim(p_phone),
      trim(p_address_line), trim(p_city), trim(p_province), trim(p_postal_code), coalesce(p_is_default, false)
    ) returning * into v_address;
  else
    update public.buyer_addresses
    set label = coalesce(nullif(trim(p_label), ''), 'Alamat'),
        recipient_name = trim(p_recipient_name),
        phone = trim(p_phone),
        address_line = trim(p_address_line),
        city = trim(p_city),
        province = trim(p_province),
        postal_code = trim(p_postal_code),
        is_default = coalesce(p_is_default, false),
        updated_at = now()
    where id = p_id and profile_id = v_profile.id
    returning * into v_address;
    if not found then
      raise exception 'Alamat tidak ditemukan.';
    end if;
  end if;
  return v_address;
end;
$$;

create or replace function public.delete_buyer_address(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'buyer' then
    raise exception 'Akun pembeli diperlukan untuk mengelola alamat.';
  end if;
  delete from public.buyer_addresses where id = p_id and profile_id = v_profile.id;
  if not found then
    raise exception 'Alamat tidak ditemukan.';
  end if;
end;
$$;

create table if not exists public.buyer_wishlist (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  sneaker_id uuid not null references public.sneakers(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, sneaker_id)
);

alter table public.buyer_wishlist enable row level security;
drop policy if exists "Buyers manage own wishlist" on public.buyer_wishlist;
create policy "Buyers manage own wishlist"
  on public.buyer_wishlist for all to authenticated
  using (
    profile_id = public.current_dk_profile_id()
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.role = 'buyer'
    )
  )
  with check (
    profile_id = public.current_dk_profile_id()
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.role = 'buyer'
    )
  );
grant select, insert, delete on public.buyer_wishlist to authenticated;
revoke all on public.buyer_wishlist from public, anon;

create table if not exists public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('order', 'offer', 'review', 'account')),
  title text not null,
  body text not null,
  order_id uuid references public.orders(id) on delete cascade,
  bid_id uuid references public.bids(id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists user_notifications_profile_created_idx
  on public.user_notifications (profile_id, created_at desc);
alter table public.user_notifications enable row level security;
drop policy if exists "Users read own notifications" on public.user_notifications;
create policy "Users read own notifications"
  on public.user_notifications for select to authenticated
  using (profile_id = public.current_dk_profile_id());
grant select on public.user_notifications to authenticated;
revoke all on public.user_notifications from public, anon;

drop policy if exists "Public all reviews" on public.reviews;
drop policy if exists "Participants read reviews" on public.reviews;
create policy "Participants read reviews"
  on public.reviews for select to authenticated
  using (
    reviewer_id = public.current_dk_profile_id()
    or seller_id = public.current_dk_profile_id()
    or exists (
      select 1 from public.profiles p
      where p.auth_user_id = auth.uid() and p.role = 'admin'
    )
  );
revoke insert, update, delete on public.reviews from public, anon, authenticated;
grant select on public.reviews to authenticated;

create or replace function public.mark_user_notifications_read(p_notification uuid default null)
returns integer
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile_id uuid := public.current_dk_profile_id();
  v_updated integer;
begin
  if v_profile_id is null then
    raise exception 'Profil akun tidak ditemukan.';
  end if;

  update public.user_notifications
  set read_at = now()
  where profile_id = v_profile_id
    and read_at is null
    and (p_notification is null or id = p_notification);
  get diagnostics v_updated = row_count;
  return v_updated;
end;
$$;

create or replace function public.create_order_profile_notifications()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_title text;
  v_body text;
begin
  if tg_op = 'INSERT' then
    insert into public.user_notifications (profile_id, category, title, body, order_id)
    select recipient.profile_id, 'order', 'Pesanan dibuat',
           'Pesanan ' || new.order_code || ' sudah tercatat dan masuk ke proses transaksi.', new.id
    from (values (new.buyer_id), (new.seller_id)) as recipient(profile_id)
    where recipient.profile_id is not null;
    return new;
  end if;

  if old.status is not distinct from new.status then
    return new;
  end if;

  case new.status
    when 'shipping_to_hub' then
      v_title := 'Pesanan menunggu dikirim ke hub';
      v_body := 'Pesanan ' || new.order_code || ' menunggu penjual mengirim barang ke hub.';
    when 'verifying_27_points' then
      v_title := 'Pemeriksaan barang dimulai';
      v_body := 'Admin mulai memeriksa barang untuk pesanan ' || new.order_code || '.';
    when 'verified_ready_to_ship' then
      v_title := 'Barang lolos pemeriksaan';
      v_body := 'Barang untuk pesanan ' || new.order_code || ' lolos pemeriksaan fisik 27 titik.';
    when 'verified_in_transit' then
      v_title := 'Pesanan dikirim ke pembeli';
      v_body := 'Informasi kurir dan resi pesanan ' || new.order_code || ' sudah tersedia.';
    when 'completed' then
      v_title := 'Transaksi selesai';
      v_body := 'Pesanan ' || new.order_code || ' telah selesai.';
    when 'cancelled' then
      v_title := 'Pesanan dibatalkan';
      v_body := 'Pesanan ' || new.order_code || ' dibatalkan setelah pemeriksaan.';
    else
      return new;
  end case;

  insert into public.user_notifications (profile_id, category, title, body, order_id)
  select recipient.profile_id, 'order', v_title, v_body, new.id
  from (values (new.buyer_id), (new.seller_id)) as recipient(profile_id)
  where recipient.profile_id is not null;
  return new;
end;
$$;

drop trigger if exists order_profile_notifications on public.orders;
create trigger order_profile_notifications
  after insert or update of status on public.orders
  for each row execute function public.create_order_profile_notifications();

create or replace function public.create_offer_profile_notifications()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seller_id uuid;
  v_listing_name text;
  v_title text;
  v_body text;
begin
  if tg_op = 'INSERT' then
    select l.seller_id, s.name
      into v_seller_id, v_listing_name
    from public.dk_listings l
    join public.sneakers s on s.id = l.sneaker_id
    where l.id = new.listing_id;
    if v_seller_id is not null then
      insert into public.user_notifications (profile_id, category, title, body, bid_id)
      values (
        v_seller_id,
        'offer',
        'Tawaran baru masuk',
        'Ada tawaran baru untuk ' || coalesce(v_listing_name, 'listing Anda') || '.',
        new.id
      );
    end if;
    return new;
  end if;

  if old.status is not distinct from new.status or new.status not in ('accepted', 'rejected', 'expired') then
    return new;
  end if;
  v_title := case new.status
    when 'accepted' then 'Tawaran diterima'
    when 'rejected' then 'Tawaran ditolak'
    else 'Tawaran kedaluwarsa'
  end;
  v_body := case new.status
    when 'accepted' then 'Penjual menerima tawaran ' || new.bid_code || '.'
    when 'rejected' then 'Penjual menolak tawaran ' || new.bid_code || '.'
    else 'Masa berlaku tawaran ' || new.bid_code || ' telah berakhir.'
  end;
  insert into public.user_notifications (profile_id, category, title, body, bid_id)
  values (new.buyer_id, 'offer', v_title, v_body, new.id);
  return new;
end;
$$;

drop trigger if exists offer_profile_notifications on public.bids;
create trigger offer_profile_notifications
  after insert or update of status on public.bids
  for each row execute function public.create_offer_profile_notifications();

create or replace function public.submit_order_review(
  p_order uuid,
  p_rating integer,
  p_tags text[],
  p_comment text
)
returns integer
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_order public.orders%rowtype;
  v_points integer;
begin
  select * into v_profile
  from public.profiles
  where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'buyer' then
    raise exception 'Akun pembeli diperlukan untuk mengirim ulasan.';
  end if;
  if p_rating < 1 or p_rating > 5 then
    raise exception 'Rating harus antara 1 sampai 5.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order and buyer_id = v_profile.id
  for update;
  if not found or v_order.status <> 'completed' then
    raise exception 'Ulasan hanya dapat dikirim untuk pesanan selesai milik Anda.';
  end if;
  if exists (
    select 1 from public.reviews
    where order_id = v_order.id and reviewer_id = v_profile.id
  ) then
    raise exception 'Ulasan untuk pesanan ini sudah pernah dikirim.';
  end if;

  insert into public.reviews (order_id, reviewer_id, seller_id, rating, tags, comment, exp_earned)
  values (
    v_order.id,
    v_profile.id,
    v_order.seller_id,
    p_rating,
    coalesce(p_tags, '{}'::text[]),
    nullif(trim(coalesce(p_comment, '')), ''),
    50
  );

  update public.profiles
  set exp_points = coalesce(exp_points, 0) + 50
  where id = v_profile.id
  returning exp_points into v_points;

  update public.profiles p
  set reviews_count = coalesce(p.reviews_count, 0) + 1,
      rating = (
        select round(avg(r.rating)::numeric, 2)
        from public.reviews r
        where r.seller_id = v_order.seller_id
      )
  where p.id = v_order.seller_id;

  return v_points;
end;
$$;

revoke all on function public.mark_user_notifications_read(uuid) from public, anon;
revoke all on function public.save_buyer_address(uuid, text, text, text, text, text, text, text, boolean) from public, anon;
revoke all on function public.delete_buyer_address(uuid) from public, anon;
revoke all on function public.submit_order_review(uuid, integer, text[], text) from public, anon;
grant execute on function public.mark_user_notifications_read(uuid) to authenticated;
grant execute on function public.save_buyer_address(uuid, text, text, text, text, text, text, text, boolean) to authenticated;
grant execute on function public.delete_buyer_address(uuid) to authenticated;
grant execute on function public.submit_order_review(uuid, integer, text[], text) to authenticated;
revoke all on function public.beli_dengan_metode(uuid, text) from public, anon;
grant execute on function public.beli_dengan_metode(uuid, text) to authenticated;

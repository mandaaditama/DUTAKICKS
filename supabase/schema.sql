-- DutaKicks Sneaker Marketplace - Supabase PostgreSQL Schema
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key default uuid_generate_v4(),
  username text unique not null,
  full_name text not null,
  role text not null default 'buyer' check (role in ('buyer', 'seller', 'admin')),
  is_verified boolean default false,
  tier text default 'MEMBER',
  rating numeric(3,2) default 5.00,
  reviews_count integer default 0,
  exp_points integer default 0,
  bank_name text,
  bank_account text,
  bank_holder text,
  created_at timestamptz default now()
);

-- 2. SNEAKERS (CATALOG)
create table if not exists public.sneakers (
  id uuid primary key default uuid_generate_v4(),
  sku text unique not null,
  brand text not null,
  name text not null,
  edition text,
  condition text not null default 'BNIB',
  release_year integer default 2022,
  category text not null default 'Sneakers',
  image_url text not null,
  gallery_urls jsonb default '[]'::jsonb,
  is_hype_drop boolean default false,
  lowest_ask bigint not null default 0,
  highest_bid bigint not null default 0,
  last_sale bigint not null default 0,
  created_at timestamptz default now()
);

-- 3. SNEAKER SIZES
create table if not exists public.sneaker_sizes (
  id uuid primary key default uuid_generate_v4(),
  sneaker_id uuid references public.sneakers(id) on delete cascade not null,
  eu_size text not null,
  us_size text not null,
  uk_size text,
  cm_size text,
  ask_price bigint,
  stock_count integer default 0,
  is_ready_ship boolean default false,
  is_bid_only boolean default false,
  unique (sneaker_id, eu_size)
);

-- 4. BIDS (TAWARAN HARGA)
create table if not exists public.bids (
  id uuid primary key default uuid_generate_v4(),
  bid_code text unique not null,
  sneaker_id uuid references public.sneakers(id) on delete cascade not null,
  buyer_id uuid references public.profiles(id) on delete set null,
  eu_size text not null,
  amount bigint not null,
  validity_days integer not null default 3,
  expires_at timestamptz,
  payment_method text default 'BCA Virtual Account',
  handling_fee bigint default 0,
  shipping_fee bigint default 25000,
  total_amount bigint not null,
  status text not null default 'active' check (status in ('active', 'accepted', 'countered', 'rejected', 'expired')),
  created_at timestamptz default now()
);

-- 5. ORDERS (PELACAKAN & ESCROW)
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_code text unique not null,
  sneaker_id uuid references public.sneakers(id) on delete set null,
  buyer_id uuid references public.profiles(id) on delete set null,
  seller_id uuid references public.profiles(id) on delete set null,
  eu_size text not null,
  us_size text not null,
  price bigint not null,
  status text not null default 'bid_accepted' check (
    status in ('bid_accepted', 'shipping_to_hub', 'verifying_27_points', 'verified_ready_to_ship', 'verified_in_transit', 'completed', 'cancelled')
  ),
  escrow_status text not null default 'locked' check (escrow_status in ('locked', 'released', 'refunded')),
  seal_code text,
  cert_code text,
  inspector_name text default 'Reza S. (#08)',
  hub_location text default 'Authenticator Hub BSD City',
  verification_progress integer default 0,
  courier_name text default 'JNE Express',
  tracking_number text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 6. AUTH CERTIFICATES (SERTIFIKAT DIGITAL & SPEKTROMETER)
create table if not exists public.auth_certificates (
  id uuid primary key default uuid_generate_v4(),
  cert_code text unique not null,
  order_id uuid references public.orders(id) on delete cascade,
  sneaker_id uuid references public.sneakers(id) on delete set null,
  seal_code text not null,
  nfc_tag_id text not null,
  nfc_uid text not null,
  ledger_hash text not null,
  protocol_version text default 'v3.4',
  inspector_name text not null,
  hub_location text not null,
  points_passed integer default 27,
  spectrometer_match numeric(5,2) default 99.80,
  lab_photos jsonb default '[]'::jsonb,
  checklist_summary jsonb default '{}'::jsonb,
  issued_at timestamptz default now()
);

-- 7. WALLET TRANSACTIONS (DOMPET DUTAVAULT)
create table if not exists public.wallet_transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  ref_code text not null,
  type text not null check (type in ('escrow_hold', 'escrow_release', 'payout_bca')),
  title text not null,
  subtitle text,
  amount bigint not null,
  fee bigint default 0,
  status text not null default 'settled' check (status in ('settled', 'locked', 'pending')),
  bank_info text,
  created_at timestamptz default now()
);

-- 8. REVIEWS (RATING PENJUAL)
create table if not exists public.reviews (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references public.orders(id) on delete cascade,
  reviewer_id uuid references public.profiles(id) on delete set null,
  seller_id uuid references public.profiles(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  tags text[] default '{}',
  comment text,
  photo_urls text[] default '{}',
  exp_earned integer default 50,
  created_at timestamptz default now()
);

-- Enable Row Level Security (RLS) dengan akses baca/tulis publik untuk demo Expo Go
-- (Untuk produksi, ketatkan policy menggunakan auth.uid())
alter table public.profiles enable row level security;
alter table public.sneakers enable row level security;
alter table public.sneaker_sizes enable row level security;
alter table public.bids enable row level security;
alter table public.orders enable row level security;
alter table public.auth_certificates enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.reviews enable row level security;

create policy "Public read profiles" on public.profiles for select using (true);
create policy "Public read sneakers" on public.sneakers for select using (true);
create policy "Public read sneaker_sizes" on public.sneaker_sizes for select using (true);
create policy "Public all bids" on public.bids for all using (true) with check (true);
create policy "Public all orders" on public.orders for all using (true) with check (true);
create policy "Public read certs" on public.auth_certificates for select using (true);
create policy "Public all wallet" on public.wallet_transactions for all using (true) with check (true);
create policy "Public all reviews" on public.reviews for all using (true) with check (true);

-- Enable Realtime untuk live bidding & order tracking
alter publication supabase_realtime add table public.bids;
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.wallet_transactions;

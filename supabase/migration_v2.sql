-- DutaKicks Migration v2: Seller Pro & DutaHub Admin / Sengketa
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- 1. Izinkan insert/update katalog untuk fitur Pasang Jual Penjual
drop policy if exists "Public insert sneakers" on public.sneakers;
create policy "Public insert sneakers" on public.sneakers for insert with check (true);
drop policy if exists "Public update sneakers" on public.sneakers;
create policy "Public update sneakers" on public.sneakers for update using (true);

drop policy if exists "Public insert sneaker_sizes" on public.sneaker_sizes;
create policy "Public insert sneaker_sizes" on public.sneaker_sizes for insert with check (true);
drop policy if exists "Public update sneaker_sizes" on public.sneaker_sizes;
create policy "Public update sneaker_sizes" on public.sneaker_sizes for update using (true);

-- 2. Tambah kolom resi & kurir inbound pada orders jika belum ada
alter table public.orders add column if not exists inbound_courier text default 'JNE Express';
alter table public.orders add column if not exists inbound_resi text default 'JNE-INB-882910';
alter table public.orders add column if not exists hub_inbound_scanned_at timestamptz;

-- 3. Tabel DISPUTES (Audit Sengketa & Escrow Investigation)
create table if not exists public.disputes (
  id uuid primary key default uuid_generate_v4(),
  dispute_code text unique not null,
  order_id uuid references public.orders(id) on delete cascade,
  order_code text not null,
  buyer_handle text not null,
  seller_handle text not null,
  claim_reason text not null,
  escrow_amount bigint not null,
  status text not null default 'investigating' check (status in ('investigating', 'resolved_release_seller', 'resolved_refund_buyer')),
  verdict_summary text,
  auditor_name text default 'Lead Auditor Reza S. (#08)',
  bap_doc_code text default '#BAP-DSP-40912',
  resolved_at timestamptz,
  created_at timestamptz default now()
);

alter table public.disputes enable row level security;
drop policy if exists "Public all disputes" on public.disputes;
create policy "Public all disputes" on public.disputes for all using (true) with check (true);

-- Realtime untuk disputes
alter publication supabase_realtime add table public.disputes;

-- Seed awal Sengketa #DSP-40912
insert into public.disputes (dispute_code, order_code, buyer_handle, seller_handle, claim_reason, escrow_amount, status, verdict_summary)
values (
  '#DSP-40912',
  '#ORD-98214',
  '@sneakerhead_jkt',
  '@sneakervault_id',
  'Klaim perbedaan warna box vintage & cek ulang NFC tag',
  2200000,
  'investigating',
  'Menunggu audit spektrometer ulang & verifikasi log NTAG 424 DNA'
)
on conflict (dispute_code) do nothing;

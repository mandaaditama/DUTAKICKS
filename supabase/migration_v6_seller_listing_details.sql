alter table public.dk_listings
  add column if not exists item_condition text not null default 'brand_new',
  add column if not exists box_condition text not null default 'perfect_box',
  add column if not exists box_image_url text;

alter table public.dk_listings
  drop constraint if exists dk_listings_item_condition_check,
  drop constraint if exists dk_listings_box_condition_check,
  add constraint dk_listings_item_condition_check
    check (item_condition in ('brand_new', 'pre_owned')),
  add constraint dk_listings_box_condition_check
    check (box_condition in ('perfect_box', 'defect_box', 'missing_box'));

create or replace function public.dk_us_size_for_eu(p_eu_size text)
returns text
language sql
immutable
strict
as $$
  select case p_eu_size
    when 'EU 36' then '4'
    when 'EU 37' then '5'
    when 'EU 38' then '5.5'
    when 'EU 39' then '6.5'
    when 'EU 40' then '7'
    when 'EU 41' then '8'
    when 'EU 42' then '8.5'
    when 'EU 43' then '9.5'
    when 'EU 44' then '10'
    when 'EU 45' then '11'
    else null
  end;
$$;

create or replace function public.create_listings(
  p_sneaker uuid,
  p_listings jsonb
)
returns setof public.dk_listings
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_item jsonb;
  v_listing public.dk_listings%rowtype;
  v_eu_size text;
  v_us_size text;
  v_item_condition text;
  v_box_condition text;
  v_box_image_url text;
  v_price bigint;
begin
  select * into v_profile
  from public.profiles
  where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'seller' then
    raise exception 'Akun penjual diperlukan untuk memasang listing.';
  end if;
  if jsonb_typeof(p_listings) is distinct from 'array' then
    raise exception 'Data listing harus berupa daftar.';
  end if;
  if jsonb_array_length(p_listings) not between 1 and 10 then
    raise exception 'Tambahkan antara 1 sampai 10 listing.';
  end if;

  for v_item in select value from jsonb_array_elements(p_listings)
  loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'Data listing tidak valid.';
    end if;
    v_eu_size := nullif(v_item->>'eu_size', '');
    v_us_size := public.dk_us_size_for_eu(v_eu_size);
    if v_us_size is null then
      raise exception 'Ukuran EU harus antara 36 dan 45.';
    end if;

    v_item_condition := nullif(v_item->>'item_condition', '');
    if v_item_condition is null or v_item_condition not in ('brand_new', 'pre_owned') then
      raise exception 'Pilih kondisi sepatu yang valid.';
    end if;
    v_box_condition := nullif(v_item->>'box_condition', '');
    if v_box_condition is null or v_box_condition not in ('perfect_box', 'defect_box', 'missing_box') then
      raise exception 'Pilih kondisi kardus yang valid.';
    end if;
    if coalesce(v_item->>'price', '') !~ '^[0-9]+$' then
      raise exception 'Harga listing tidak valid.';
    end if;
    v_price := (v_item->>'price')::bigint;
    if v_price < 500000 then
      raise exception 'Harga minimum listing adalah Rp 500.000.';
    end if;
    v_box_image_url := nullif(v_item->>'box_image_url', '');

    insert into public.dk_listings (
      seller_id, sneaker_id, eu_size, us_size, price,
      item_condition, box_condition, box_image_url
    )
    values (
      v_profile.id, p_sneaker, v_eu_size, v_us_size, v_price,
      v_item_condition, v_box_condition, v_box_image_url
    )
    returning * into v_listing;
    return next v_listing;
  end loop;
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

  v_us_size := public.dk_us_size_for_eu(p_eu_size);
  if v_us_size is null then
    raise exception 'Ukuran EU harus antara 36 dan 45.';
  end if;

  update public.dk_listings
  set eu_size = p_eu_size, us_size = v_us_size, price = p_price, updated_at = now()
  where id = p_listing;

  update public.bids
  set status = 'rejected'
  where listing_id = p_listing and status = 'active';
end;
$$;

insert into storage.buckets (id, name, public)
values ('seller-listing-box-photos', 'seller-listing-box-photos', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Seller uploads listing box photos" on storage.objects;
create policy "Seller uploads listing box photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'seller-listing-box-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Seller deletes own listing box photos" on storage.objects;
create policy "Seller deletes own listing box photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'seller-listing-box-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

revoke all on function public.dk_us_size_for_eu(text) from public, anon, authenticated;
revoke all on function public.create_listings(uuid, jsonb) from public, anon;
revoke all on function public.update_listing(uuid, text, bigint) from public;
grant execute on function public.create_listings(uuid, jsonb) to authenticated;
grant execute on function public.update_listing(uuid, text, bigint) to authenticated;

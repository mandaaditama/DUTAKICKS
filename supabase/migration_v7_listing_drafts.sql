alter table public.dk_listings
  drop constraint if exists dk_listings_status_check,
  add constraint dk_listings_status_check
    check (status in ('draft', 'available', 'reserved', 'sold', 'withdrawn'));

create or replace function public.create_listing_drafts(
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
    raise exception 'Akun penjual diperlukan untuk menyimpan draft.';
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
      item_condition, box_condition, box_image_url, status
    )
    values (
      v_profile.id, p_sneaker, v_eu_size, v_us_size, v_price,
      v_item_condition, v_box_condition, v_box_image_url, 'draft'
    )
    returning * into v_listing;
    return next v_listing;
  end loop;
end;
$$;

create or replace function public.update_listing_draft(
  p_listing uuid,
  p_sneaker uuid,
  p_eu_size text,
  p_price bigint,
  p_item_condition text,
  p_box_condition text,
  p_box_image_url text
)
returns public.dk_listings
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
    raise exception 'Akun penjual diperlukan untuk mengubah draft.';
  end if;
  select * into v_listing
  from public.dk_listings
  where id = p_listing
  for update;
  if not found or v_listing.seller_id <> v_profile.id or v_listing.status <> 'draft' then
    raise exception 'Draft tidak ditemukan atau tidak dapat diubah.';
  end if;
  v_us_size := public.dk_us_size_for_eu(p_eu_size);
  if v_us_size is null then
    raise exception 'Ukuran EU harus antara 36 dan 45.';
  end if;
  if p_price < 500000 then
    raise exception 'Harga minimum listing adalah Rp 500.000.';
  end if;
  if p_item_condition is null or p_item_condition not in ('brand_new', 'pre_owned') then
    raise exception 'Pilih kondisi sepatu yang valid.';
  end if;
  if p_box_condition is null or p_box_condition not in ('perfect_box', 'defect_box', 'missing_box') then
    raise exception 'Pilih kondisi kardus yang valid.';
  end if;

  update public.dk_listings
  set sneaker_id = p_sneaker,
      eu_size = p_eu_size,
      us_size = v_us_size,
      price = p_price,
      item_condition = p_item_condition,
      box_condition = p_box_condition,
      box_image_url = nullif(p_box_image_url, ''),
      updated_at = now()
  where id = p_listing
  returning * into v_listing;
  return v_listing;
end;
$$;

create or replace function public.publish_listing_draft(p_listing uuid)
returns public.dk_listings
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_listing public.dk_listings%rowtype;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'seller' then
    raise exception 'Akun penjual diperlukan untuk mempublikasikan listing.';
  end if;
  select * into v_listing
  from public.dk_listings
  where id = p_listing
  for update;
  if not found or v_listing.seller_id <> v_profile.id or v_listing.status <> 'draft' then
    raise exception 'Draft tidak ditemukan atau sudah dipublikasikan.';
  end if;

  update public.dk_listings
  set status = 'available', updated_at = now()
  where id = p_listing
  returning * into v_listing;
  return v_listing;
end;
$$;

create or replace function public.delete_listing_draft(p_listing uuid)
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
  v_listing public.dk_listings%rowtype;
begin
  select * into v_profile from public.profiles where auth_user_id = auth.uid();
  if not found or v_profile.role <> 'seller' then
    raise exception 'Akun penjual diperlukan untuk menghapus draft.';
  end if;
  select * into v_listing
  from public.dk_listings
  where id = p_listing
  for update;
  if not found or v_listing.seller_id <> v_profile.id or v_listing.status <> 'draft' then
    raise exception 'Draft tidak ditemukan atau tidak dapat dihapus.';
  end if;

  delete from public.dk_listings where id = p_listing;
  return v_listing.box_image_url;
end;
$$;

revoke all on function public.create_listing_drafts(uuid, jsonb) from public, anon;
revoke all on function public.update_listing_draft(uuid, uuid, text, bigint, text, text, text) from public, anon;
revoke all on function public.publish_listing_draft(uuid) from public, anon;
revoke all on function public.delete_listing_draft(uuid) from public, anon;
grant execute on function public.create_listing_drafts(uuid, jsonb) to authenticated;
grant execute on function public.update_listing_draft(uuid, uuid, text, bigint, text, text, text) to authenticated;
grant execute on function public.publish_listing_draft(uuid) to authenticated;
grant execute on function public.delete_listing_draft(uuid) to authenticated;

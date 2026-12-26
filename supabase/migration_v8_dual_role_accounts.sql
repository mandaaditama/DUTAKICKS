-- Run after migration_v7_listing_drafts.sql.

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('buyer', 'seller', 'both', 'admin'));

create or replace function public.enable_dual_role()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_role text;
begin
  select role into v_role
  from public.profiles
  where auth_user_id = auth.uid()
  for update;

  if not found then
    raise exception 'Profil akun tidak ditemukan.';
  end if;
  if v_role not in ('buyer', 'seller', 'both') then
    raise exception 'Akun ini tidak dapat mengaktifkan mode pembeli dan penjual.';
  end if;

  update public.profiles
  set role = 'both'
  where auth_user_id = auth.uid();
end;
$$;

revoke all on function public.enable_dual_role() from public, anon;
grant execute on function public.enable_dual_role() to authenticated;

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

  if v_profile.role in ('seller', 'both')
    and v_order.seller_id = v_profile.id
    and v_order.status = 'bid_accepted' then
    update public.orders set status = 'shipping_to_hub', updated_at = now() where id = p_order;
  elsif v_profile.role = 'admin' and v_order.status = 'shipping_to_hub' then
    update public.orders set status = 'verifying_27_points', updated_at = now() where id = p_order;
  elsif v_profile.role = 'admin' and v_order.status = 'verifying_27_points' then
    update public.orders
    set status = 'verified_in_transit', verification_progress = 27, updated_at = now()
    where id = p_order;
  elsif v_profile.role in ('buyer', 'both')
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

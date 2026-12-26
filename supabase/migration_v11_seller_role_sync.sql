-- Re-sync separate buyer/seller profile roles from Auth metadata, then allow
-- only the authenticated seller who owns an available listing to withdraw it.
update public.profiles p
set role = u.raw_user_meta_data->>'role'
from auth.users u
where p.auth_user_id = u.id
  and u.raw_user_meta_data->>'role' in ('buyer', 'seller')
  and p.role is distinct from u.raw_user_meta_data->>'role';

create or replace function public.withdraw_listing(p_listing uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_profile public.profiles%rowtype;
begin
  select * into v_profile
  from public.profiles
  where auth_user_id = auth.uid();

  if not found then
    raise exception 'Profil akun tidak terhubung ke akun Auth.';
  end if;
  if v_profile.role <> 'seller' then
    raise exception 'Akun penjual diperlukan untuk menghapus listing.';
  end if;

  update public.dk_listings
  set status = 'withdrawn', updated_at = now()
  where id = p_listing
    and seller_id = v_profile.id
    and status = 'available';

  if not found then
    raise exception 'Listing tidak ditemukan atau sudah terjual.';
  end if;

  update public.bids
  set status = 'rejected'
  where listing_id = p_listing and status = 'active';
end;
$$;

revoke all on function public.withdraw_listing(uuid) from public, anon;
grant execute on function public.withdraw_listing(uuid) to authenticated;

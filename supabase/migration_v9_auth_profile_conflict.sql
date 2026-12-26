create or replace function public.buat_profil()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (auth_user_id, username, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', 'user') || '-' || left(new.id::text, 4),
    coalesce(new.raw_user_meta_data->>'full_name', 'Member'),
    case
      when new.raw_user_meta_data->>'role' = 'seller' then 'seller'
      else 'buyer'
    end
  )
  on conflict (auth_user_id) do nothing;

  return new;
end;
$$;

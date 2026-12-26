-- Run in the Supabase SQL Editor after creating the admin Auth user manually.
-- Replace the email below with the exact admin email, then verify the result.
update public.profiles p
set role = 'admin'
from auth.users u
where p.auth_user_id = u.id
  and lower(u.email) = lower('GANTI_DENGAN_EMAIL_ADMIN');

select u.email, p.full_name, p.username, p.role
from auth.users u
join public.profiles p on p.auth_user_id = u.id
where lower(u.email) = lower('GANTI_DENGAN_EMAIL_ADMIN');

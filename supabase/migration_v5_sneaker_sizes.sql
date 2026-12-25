-- Run after schema.sql and seed.sql to add seeded sizes for the remaining catalog sneakers.

insert into public.sneaker_sizes (
  sneaker_id, eu_size, us_size, uk_size, cm_size, ask_price,
  stock_count, is_ready_ship, is_bid_only
)
values
  ('aaaa2222-2222-2222-2222-222222222222', 'EU 40', '7', '6', '25', 1620000, 4, true, false),
  ('aaaa2222-2222-2222-2222-222222222222', 'EU 41', '8', '7', '26', 1590000, 3, true, false),
  ('aaaa2222-2222-2222-2222-222222222222', 'EU 42', '8.5', '7.5', '26.5', 1550000, 6, true, false),
  ('aaaa3333-3333-3333-3333-333333333333', 'EU 42', '8.5', '7.5', '26.5', 3850000, 2, true, false),
  ('aaaa3333-3333-3333-3333-333333333333', 'EU 43', '9.5', '8.5', '27.5', 3900000, 1, false, false),
  ('aaaa4444-4444-4444-4444-444444444444', 'EU 42', '8.5', '7.5', '26.5', 14200000, 1, true, false),
  ('aaaa5555-5555-5555-5555-555555555555', 'EU 42', '8.5', '7.5', '26.5', 2190000, 5, true, false)
on conflict (sneaker_id, eu_size) do nothing;

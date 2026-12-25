-- DutaKicks Seed Data (Sesuai data pada desain Stitch)
-- Jalankan setelah schema.sql di Supabase SQL Editor

insert into public.profiles (id, username, full_name, role, is_verified, tier, rating, reviews_count, exp_points, bank_name, bank_account, bank_holder)
values
  ('11111111-1111-1111-1111-111111111111', '@sneakerhead_jkt', 'Duta Sneakerhead', 'buyer', true, 'MEMBER', 5.00, 28, 350, 'BCA', '8820112233', 'Duta Sneakerhead'),
  ('22222222-2222-2222-2222-222222222222', '@sneakervault_id', 'SneakerVault Indonesia', 'seller', true, 'TIER 1 PRO', 4.90, 142, 1200, 'BCA', '8820491021', 'Duta Sneaker Pro')
on conflict (username) do nothing;

insert into public.sneakers (id, sku, brand, name, edition, condition, release_year, category, image_url, is_hype_drop, lowest_ask, highest_bid, last_sale)
values
  ('aaaa1111-1111-1111-1111-111111111111', 'DZ5485-612', 'Jordan Brand', 'Air Jordan 1 Retro High OG ''Chicago Lost & Found''', 'Vintage Box Edition', 'BNIB', 2022, 'Sneakers', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBpyr42CMofghRkTbuLykl9J8Reo_iMeEjAcx-krdFNVNpSqJT_iyV_j6sXZmdttqMSlnSB1xjPAmjL2it3x2XTL-7pcB4M18cFbi9C1FadFRwVVxlUCL3q1lgPeHEtnDshJvS8iMuyD5UQfJ_H_PpdGimBoejXbmNOJe1sqgva7VEYZvsykD0LV0Zp2P-ivIfTre-I1Yj2ru1_QloNIaCDfnk0oHSq5pZKEXJCwWxuZHs0JHQhbbTWLg', true, 2450000, 2100000, 2300000),
  ('aaaa2222-2222-2222-2222-222222222222', 'DD1391-100', 'Nike', 'Nike Dunk Low ''Panda'' Retro White Black', 'Retro 2021', 'BNIB', 2021, 'Sneakers', 'https://lh3.googleusercontent.com/aida-public/AB6AXuB6ot1Zp0ItNNVVunDLS1Ex-T-z-S2-kSy__AMoN1oyNTUdSzFUWQmdswldPOBIV6CEE7nLYzABWYYI3dirElva7SCQ1alRXsRd8f0zLC6Z67OEhbEzqVb_sYVntwC83idejJCJb5wopp3f2aM721QLiegUFOixmUGSqb4qUjz5J0KGRCBT75LHJZgnEpm3p-Q4I9mdJ9Bae4uMFCfzZB7lk5FyFTgyptXBlQbPRJI1', false, 1550000, 1450000, 1500000),
  ('aaaa3333-3333-3333-3333-333333333333', 'M990GL6', 'New Balance', 'New Balance 990v6 Made in USA Grey', 'Made in USA', 'BNIB', 2023, 'Sneakers', 'https://lh3.googleusercontent.com/aida-public/AB6AXuC44dxsSVxl1WkDlOgvEDW0EXnoewxY8YdASH-c0QdM3dj8ZDlisHcmXPaqc-4N3MOF0pLSZ4f0m8_faT6J8O3NDxk-gUm3SeEMx4WXKVCKbeZoKPXJXt5r2BkibteL43Fl7gaZJ6QAUIi1s7jFSHABoOoYQhONrlvU7UtIofoGYmU3IQXYyeUoQarVomaTN6O_7bkPfxESsN4mliNPLMCgpwE8cofB7bOiuBLbReji', false, 3850000, 3700000, 3800000),
  ('aaaa4444-4444-4444-4444-444444444444', 'DM7866-162', 'Jordan x Cactus Jack', 'Travis Scott x AJ1 Low ''Reverse Mocha''', 'Cactus Jack', 'BNIB', 2022, 'Sneakers', 'https://lh3.googleusercontent.com/aida-public/AB6AXuB19u3dBcJ8Ej1uAKZYjjOshlyhvwOwj3htdI3R-im2VDDqAsyAp3WidHaSnZ-Lf1N5GOPvCRvfzA15XY5y8JRayScpA_O1NgPfO9P8hCvundRbcTsoNd0ORRzCBJ3F7hUXhRIBJ8q6N4L024bnTVnxZDkuifFT_jnULz0C3c6tnXLM2kWkCjlDyUIocwRplX0GovqiwZ70WVYTSZEAQ8mXyVQqAhIwpJjXCIaDlJUu', true, 14200000, 13500000, 14000000),
  ('aaaa5555-5555-5555-5555-555555555555', 'B75806', 'adidas Originals', 'Samba OG Cloud White Core Black Gum', 'Classic Gum', 'BNIB', 2023, 'Sneakers', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCDe7MJii6pmMpOFcpb_6Xie8c0fgtAqPEZ2jtjC7z5GYLDpnh6jZwwrfgduVp_Q-yoCkxJfmCjRaN9l-Zktoqk5sw5FP5qY0TLpX4lPcXO6dUkm0C97g5cyWqTFFCQ5eI1_ztfzDDYiOfvBaL_gXSxx6ggij4Ny6cCD8tGPurMaNlEnyI0bbmo0bbLsE26MjPc1O_yWukvI_k71ySAAPYM2CTGq9-EkSuGuOfG-UtE', false, 2190000, 2000000, 2150000)
on conflict (sku) do nothing;

insert into public.sneaker_sizes (sneaker_id, eu_size, us_size, uk_size, cm_size, ask_price, stock_count, is_ready_ship, is_bid_only)
values
  ('aaaa1111-1111-1111-1111-111111111111', 'EU 40', '7', '6', '25', 2650000, 3, false, false),
  ('aaaa1111-1111-1111-1111-111111111111', 'EU 41', '8', '7', '26', 2590000, 2, false, false),
  ('aaaa1111-1111-1111-1111-111111111111', 'EU 42', '8.5', '7.5', '26.5', 2450000, 4, true, false),
  ('aaaa1111-1111-1111-1111-111111111111', 'EU 42.5', '9', '8', '27', 2700000, 5, false, false),
  ('aaaa1111-1111-1111-1111-111111111111', 'EU 43', '9.5', '8.5', '27.5', 2520000, 1, false, false),
  ('aaaa1111-1111-1111-1111-111111111111', 'EU 44', '10', '9', '28', 2800000, 2, true, false),
  ('aaaa1111-1111-1111-1111-111111111111', 'EU 45', '11', '10', '29', 2890000, 2, false, false),
  ('aaaa1111-1111-1111-1111-111111111111', 'EU 46', '12', '11', '30', null, 0, false, true)
on conflict (sneaker_id, eu_size) do nothing;

insert into public.sneaker_sizes (sneaker_id, eu_size, us_size, uk_size, cm_size, ask_price, stock_count, is_ready_ship, is_bid_only)
values
  ('aaaa2222-2222-2222-2222-222222222222', 'EU 40', '7', '6', '25', 1620000, 4, true, false),
  ('aaaa2222-2222-2222-2222-222222222222', 'EU 41', '8', '7', '26', 1590000, 3, true, false),
  ('aaaa2222-2222-2222-2222-222222222222', 'EU 42', '8.5', '7.5', '26.5', 1550000, 6, true, false),
  ('aaaa3333-3333-3333-3333-333333333333', 'EU 42', '8.5', '7.5', '26.5', 3850000, 2, true, false),
  ('aaaa3333-3333-3333-3333-333333333333', 'EU 43', '9.5', '8.5', '27.5', 3900000, 1, false, false),
  ('aaaa4444-4444-4444-4444-444444444444', 'EU 42', '8.5', '7.5', '26.5', 14200000, 1, true, false),
  ('aaaa5555-5555-5555-5555-555555555555', 'EU 42', '8.5', '7.5', '26.5', 2190000, 5, true, false)
on conflict (sneaker_id, eu_size) do nothing;

insert into public.orders (id, order_code, sneaker_id, buyer_id, seller_id, eu_size, us_size, price, status, escrow_status, seal_code, cert_code, inspector_name, hub_location, verification_progress, courier_name, tracking_number)
values
  ('bbbb1111-1111-1111-1111-111111111111', '#ORD-98214', 'aaaa1111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'EU 42', 'US 8.5', 2200000, 'verifying_27_points', 'locked', 'DK-SEAL-882910', 'DK-AUTH-882910', 'Reza S. (#08)', 'Authenticator Hub BSD City', 18, 'JNE Express', 'JNE-DK-8829101')
on conflict (order_code) do nothing;

insert into public.auth_certificates (cert_code, order_id, sneaker_id, seal_code, nfc_tag_id, nfc_uid, ledger_hash, protocol_version, inspector_name, hub_location, points_passed, spectrometer_match)
values
  ('DK-AUTH-882910', 'bbbb1111-1111-1111-1111-111111111111', 'aaaa1111-1111-1111-1111-111111111111', 'DK-SEAL-882910', '#DK-NFC-99120', '04:A2:8F:7C:19:99:12', '0x8f2a99c4b1d7...7c19', 'v3.4', 'Reza S. (#08-AUTH)', 'Lab Hub BSD City', 27, 99.80)
on conflict (cert_code) do nothing;

insert into public.wallet_transactions (user_id, order_id, ref_code, type, title, subtitle, amount, fee, status, bank_info)
values
  ('22222222-2222-2222-2222-222222222222', 'bbbb1111-1111-1111-1111-111111111111', 'BCA-DK-7729104882', 'payout_bca', 'Pencairan Saldo Instan ke Rekening BCA', 'BCA • 8820491021 • BI-FAST', -4850000, 0, 'settled', 'BCA 8820491021'),
  ('22222222-2222-2222-2222-222222222222', 'bbbb1111-1111-1111-1111-111111111111', '#ORD-98214', 'escrow_release', 'Pelepasan Escrow AJ1 High OG ''Chicago''', 'Order #ORD-98214 • @sneakerhead_jkt', 2200000, 0, 'settled', null),
  ('22222222-2222-2222-2222-222222222222', null, '#ORD-89211', 'escrow_release', 'Pelepasan Escrow Nike Dunk Low ''Panda''', 'Order #ORD-89211 • @alvin_kicks', 1800000, 0, 'settled', null),
  ('22222222-2222-2222-2222-222222222222', 'bbbb1111-1111-1111-1111-111111111111', '#ORD-98214-HOLD', 'escrow_hold', 'Dana Tertahan (Escrow Terkunci)', 'Hold #ORD-98214 • Hub Verifikasi', 2200000, 0, 'locked', null);

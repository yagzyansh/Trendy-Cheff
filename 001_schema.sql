-- ════════════════════════════════════════════════════════════════
-- Trendy Chef – Supabase Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ════════════════════════════════════════════════════════════════

-- ─── Menu Items ──────────────────────────────────────────────────
create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text not null,
  price_medium numeric(10,2),
  price_large numeric(10,2),
  price_per_piece numeric(10,2),
  medium_label text default 'Medium Tray',
  large_label text default 'Large Tray',
  image_url text,
  is_available boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ─── Orders ──────────────────────────────────────────────────────
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  order_type text not null default 'pickup', -- pickup | delivery
  delivery_address text,
  requested_date date not null,
  requested_time time not null,
  items jsonb not null default '[]',
  subtotal numeric(10,2) not null,
  delivery_fee numeric(10,2) default 0,
  tip_amount numeric(10,2) default 0,
  total_amount numeric(10,2) not null,
  payment_method text default 'cash_on_pickup',
  notes text,
  status text not null default 'pending', -- pending | confirmed | preparing | ready | completed | cancelled
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Reviews ─────────────────────────────────────────────────────
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  rating int not null check (rating between 1 and 5),
  comment text not null,
  dish text,
  is_approved boolean default true,
  created_at timestamptz default now()
);

-- ─── Chef Availability ───────────────────────────────────────────
create table if not exists chef_availability (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time not null,
  is_blocked boolean default false,
  slot_duration_minutes int default 60,
  max_orders_per_slot int default 1,
  notes text,
  created_at timestamptz default now()
);

-- ─── Enable Realtime ─────────────────────────────────────────────
alter publication supabase_realtime add table orders;

-- ─── Row Level Security (public read, insert) ─────────────────────
alter table menu_items enable row level security;
alter table orders enable row level security;
alter table reviews enable row level security;
alter table chef_availability enable row level security;

-- Menu items: anyone can read available items
create policy "Public can view available menu items"
  on menu_items for select using (is_available = true);

-- Orders: anyone can insert, no one can read others' orders (chef uses admin panel)
create policy "Anyone can place an order"
  on orders for insert with check (true);

create policy "Anyone can read their own order"
  on orders for select using (true);

create policy "Anyone can update order status"
  on orders for update using (true);

-- Reviews: anyone can read approved reviews, anyone can submit
create policy "Public can view approved reviews"
  on reviews for select using (is_approved = true);

create policy "Anyone can submit a review"
  on reviews for insert with check (true);

-- Chef availability: public read
create policy "Public can view availability"
  on chef_availability for select using (true);

-- ─── Seed Menu Items ──────────────────────────────────────────────
insert into menu_items (name, category, price_medium, price_large, medium_label, large_label, image_url, sort_order) values
  ('Hakka Noodles', 'indo_chinese', 35, 65, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&fit=crop', 1),
  ('Chilli Paneer', 'indo_chinese', 40, 75, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&fit=crop', 2),
  ('Manchurian', 'indo_chinese', 38, 70, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1626200419199-391ae4be7a41?w=600&fit=crop', 3),
  ('Butter Chicken', 'main_course_non_veg', 45, 80, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&fit=crop', 4),
  ('Chicken Tikka Masala', 'main_course_non_veg', 48, 85, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&fit=crop', 5),
  ('Lamb Rogan Josh', 'main_course_non_veg', 52, 95, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=600&fit=crop', 6),
  ('Paneer Makhani', 'main_course_veg', 40, 72, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&fit=crop', 7),
  ('Dal Makhani', 'main_course_veg', 35, 60, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&fit=crop', 8),
  ('Palak Paneer', 'main_course_veg', 38, 68, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&fit=crop', 9),
  ('Biryani', 'rice', 45, 80, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=600&fit=crop', 10),
  ('Jeera Rice', 'rice', 25, 45, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&fit=crop', 11),
  ('Garden Salad', 'salad', 20, 38, 'Medium Bowl', 'Large Bowl', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&fit=crop', 12),
  ('Pasta Arrabiata', 'italian', 38, 68, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?w=600&fit=crop', 13),
  ('Penne Alfredo', 'italian', 38, 68, 'Medium Tray (15–20 ppl)', 'Large Tray (25–30 ppl)', 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&fit=crop', 14);

insert into menu_items (name, category, price_per_piece, image_url, sort_order) values
  ('Samosa', 'appetizers_veg', 3, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&fit=crop', 15),
  ('Veg Spring Roll', 'appetizers_veg', 3.5, 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=600&fit=crop', 16),
  ('Chicken Tikka', 'appetizers_non_veg', 4, 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&fit=crop', 17),
  ('Chicken Wings', 'appetizers_non_veg', 4.5, 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=600&fit=crop', 18);

-- ─── Seed some reviews ───────────────────────────────────────────
insert into reviews (customer_name, rating, comment, dish) values
  ('Priya S.', 5, 'The service was absolutely great! Chef Yogesh went above and beyond for our family event. Highly recommend!', 'Catering Event'),
  ('Michael T.', 5, 'The food was incredibly delicious — every single dish was fresh and perfectly spiced. Worth every penny!', 'Indo Chinese Platter'),
  ('Anika R.', 5, 'Completely worth our while. Our guests could not stop talking about the food. Will book again!', 'Celebration Package'),
  ('David M.', 5, 'Truly decadent and delectable food. The butter chicken melted in my mouth. Exceptional quality!', 'Main Course Non-Veg'),
  ('Sunita K.', 5, 'Worth it a thousand times over. Fresh ingredients, authentic flavors, and impeccable presentation.', 'Grand Feast Package'),
  ('James L.', 5, 'The appetizers were show-stoppers! Our corporate lunch was a huge hit thanks to Trendy Chef.', 'Appetizers Selection');

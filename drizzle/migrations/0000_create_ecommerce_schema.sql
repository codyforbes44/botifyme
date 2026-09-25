begin;

-- ============ ENUMS ============
create type public.product_status as enum ('draft', 'active');
create type public.app_role as enum ('admin', 'moderator', 'user');
create type public.order_status as enum ('pending', 'paid', 'fulfilled', 'cancelled', 'refunded');

-- ============ USER ROLES ============
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "users read own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;

-- ============ PROFILES ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "profiles read own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles upsert own" on public.profiles
  for insert to authenticated with check (id = auth.uid());
create policy "profiles update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ============ CATEGORIES ============
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.categories to anon, authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "categories public read" on public.categories
  for select to anon, authenticated using (true);

-- ============ PRODUCTS ============
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  price numeric(10,2) not null check (price >= 0),
  currency text not null default 'EUR',
  image_url text,
  lifestyle_image_url text,
  material text,
  dimensions text,
  weight text,
  editor_notes text,
  description text,
  is_new boolean not null default false,
  status public.product_status not null default 'active',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "products public read" on public.products
  for select to anon, authenticated using (status = 'active');

-- ============ FAVORITES (wishlist) ============
create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);
grant select, insert, delete on public.favorites to authenticated;
grant all on public.favorites to service_role;
alter table public.favorites enable row level security;
create policy "favorites read own" on public.favorites
  for select to authenticated using (user_id = auth.uid());
create policy "favorites insert own" on public.favorites
  for insert to authenticated with check (user_id = auth.uid());
create policy "favorites delete own" on public.favorites
  for delete to authenticated using (user_id = auth.uid());

-- ============ CART ITEMS ============
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);
grant select, insert, update, delete on public.cart_items to authenticated;
grant all on public.cart_items to service_role;
alter table public.cart_items enable row level security;
create policy "cart read own" on public.cart_items
  for select to authenticated using (user_id = auth.uid());
create policy "cart insert own" on public.cart_items
  for insert to authenticated with check (user_id = auth.uid());
create policy "cart update own" on public.cart_items
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "cart delete own" on public.cart_items
  for delete to authenticated using (user_id = auth.uid());

-- ============ ORDERS ============
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status public.order_status not null default 'pending',
  total numeric(10,2) not null check (total >= 0),
  currency text not null default 'EUR',
  created_at timestamptz not null default now()
);
grant select, insert on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "orders read own" on public.orders
  for select to authenticated using (user_id = auth.uid());
create policy "orders insert own" on public.orders
  for insert to authenticated with check (user_id = auth.uid());

-- ============ ORDER ITEMS ============
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  price numeric(10,2) not null,
  quantity int not null check (quantity > 0)
);
grant select, insert on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "order_items read own" on public.order_items
  for select to authenticated using (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );
create policy "order_items insert own" on public.order_items
  for insert to authenticated with check (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- ============ SEED: CATEGORIES ============
insert into public.categories (name, slug, sort_order) values
  ('Rings', 'rings', 1),
  ('Necklaces', 'necklaces', 2),
  ('Earrings', 'earrings', 3),
  ('Bracelets', 'bracelets', 4),
  ('Watches', 'watches', 5);

-- ============ SEED: PRODUCTS ============
insert into public.products
  (name, slug, category_id, price, currency, image_url, lifestyle_image_url, material, dimensions, weight, editor_notes, is_new, sort_order)
select
  p.name, p.slug, c.id, p.price, 'EUR', p.image_url,
  case when p.category = 'Earrings' then 'organic-earring.png' else 'link-bracelet.png' end,
  p.material, p.dimensions, p.weight, p.editor_notes, p.is_new, p.sort_order
from (values
  ('Pantheon','pantheon','Earrings',2850.00,'pantheon.jpg','18k Gold Plated Sterling Silver','2.5cm x 1.2cm','4.2g per earring','A modern interpretation of classical architecture, these earrings bridge timeless elegance with contemporary minimalism.',true,1),
  ('Eclipse','eclipse','Bracelets',3200.00,'eclipse.jpg','Polished 18k Gold','18cm length','12.5g',null,false,2),
  ('Halo','halo','Earrings',1950.00,'halo.jpg','Sterling Silver with Freshwater Pearl','3.0cm x 1.0cm','3.8g per earring',null,true,3),
  ('Oblique','oblique','Earrings',1650.00,'oblique.jpg','Brushed Sterling Silver','2.0cm x 0.8cm','2.9g per earring',null,false,4),
  ('Lintel','lintel','Earrings',2250.00,'lintel.jpg','18k Gold Vermeil','3.2cm x 1.5cm','5.1g per earring',null,false,5),
  ('Shadowline','shadowline','Bracelets',3950.00,'shadowline.jpg','Oxidized Sterling Silver','19cm length','14.0g',null,false,6),
  ('Meridian','meridian','Earrings',2450.00,'pantheon.jpg','18k Gold Plated Sterling Silver','2.5cm x 1.2cm','4.2g per earring',null,false,7),
  ('Vertex','vertex','Bracelets',2800.00,'eclipse.jpg','Polished 18k Gold','18cm length','12.5g',null,false,8),
  ('Apex','apex','Earrings',1550.00,'halo.jpg','Sterling Silver','2.5cm x 1.0cm','3.2g per earring',null,false,9),
  ('Zenith','zenith','Earrings',1850.00,'oblique.jpg','Brushed Sterling Silver','2.0cm x 0.8cm','2.9g per earring',null,false,10),
  ('Prism','prism','Earrings',2050.00,'lintel.jpg','18k Gold Vermeil','3.2cm x 1.5cm','5.1g per earring',null,false,11),
  ('Radiant','radiant','Bracelets',3650.00,'shadowline.jpg','Oxidized Sterling Silver','19cm length','14.0g',null,false,12),
  ('Stellar','stellar','Earrings',2150.00,'pantheon.jpg','18k Gold Plated Sterling Silver','2.5cm x 1.2cm','4.2g per earring',null,false,13),
  ('Cosmos','cosmos','Bracelets',2950.00,'eclipse.jpg','Polished 18k Gold','18cm length','12.5g',null,false,14),
  ('Aurora','aurora','Earrings',1750.00,'halo.jpg','Sterling Silver','2.5cm x 1.0cm','3.2g per earring',null,false,15),
  ('Nebula','nebula','Earrings',1850.00,'oblique.jpg','Brushed Sterling Silver','2.0cm x 0.8cm','2.9g per earring',null,false,16),
  ('Orbit','orbit','Earrings',2350.00,'lintel.jpg','18k Gold Vermeil','3.2cm x 1.5cm','5.1g per earring',null,false,17),
  ('Galaxy','galaxy','Bracelets',3450.00,'shadowline.jpg','Oxidized Sterling Silver','19cm length','14.0g',null,false,18),
  ('Lunar','lunar','Earrings',2050.00,'pantheon.jpg','18k Gold Plated Sterling Silver','2.5cm x 1.2cm','4.2g per earring',null,false,19),
  ('Solar','solar','Bracelets',3150.00,'eclipse.jpg','Polished 18k Gold','18cm length','12.5g',null,false,20),
  ('Astral','astral','Earrings',1650.00,'halo.jpg','Sterling Silver','2.5cm x 1.0cm','3.2g per earring',null,false,21),
  ('Cosmic','cosmic','Earrings',1950.00,'oblique.jpg','Brushed Sterling Silver','2.0cm x 0.8cm','2.9g per earring',null,false,22),
  ('Celestial','celestial','Earrings',2250.00,'lintel.jpg','18k Gold Vermeil','3.2cm x 1.5cm','5.1g per earring',null,false,23),
  ('Ethereal','ethereal','Bracelets',3750.00,'shadowline.jpg','Oxidized Sterling Silver','19cm length','14.0g',null,false,24)
) as p(name, slug, category, price, image_url, material, dimensions, weight, editor_notes, is_new, sort_order)
join public.categories c on c.slug = lower(replace(p.category, ' ', '-'));

commit;

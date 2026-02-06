create extension if not exists "pgcrypto";

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text default '',
  image_url text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text default '',
  pricing_mode text not null check (pricing_mode in ('mrp','weight')),
  mrp numeric,
  weight_g numeric,
  making_charge_pct numeric,
  stock_status text not null default 'in_stock' check (stock_status in ('in_stock','sold_out')),
  inventory integer,
  image_url text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.settings (
  key text primary key,
  value text
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_slug_idx on public.products(slug);

insert into public.settings (key, value)
values ('silver_price_per_gram', '85')
on conflict (key) do nothing;

insert into public.settings (key, value)
values ('sold_out_visibility', 'show')
on conflict (key) do nothing;

-- Montclair Supply: product catalogue setup.
-- Run this ONCE in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Before running, replace CLIENT_EMAIL_HERE (last section) with the email the owner will log in with,
-- AFTER creating that user in Dashboard > Authentication > Users > Add user (tick "Auto Confirm User").

-- 1. Products ---------------------------------------------------------------
create table if not exists public.products (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  title            text not null check (char_length(title) between 1 and 160),
  description      text not null default '',
  price            numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2) check (compare_at_price is null or compare_at_price >= 0),
  category         text not null,
  labels           text[] not null default '{}',
  in_stock         boolean not null default true,
  visible          boolean not null default true,
  images           text[] not null default '{}',
  colors           jsonb not null default '[]'::jsonb, -- [{"name":"Navy","hex":"#1e3a5f"}]; empty = no colour choice
  sizes            jsonb not null default '[]'::jsonb, -- [{"name":"Small","price":45}]; empty = no size choice
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Safe on databases created before colours existed.
alter table public.products add column if not exists colors jsonb not null default '[]'::jsonb;
alter table public.products add column if not exists sizes jsonb not null default '[]'::jsonb;

create index if not exists products_category_idx on public.products (category);
create index if not exists products_created_idx on public.products (created_at desc);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- 2. Who counts as an admin ---------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;

drop policy if exists "admins can see their own row" on public.admins;
create policy "admins can see their own row" on public.admins
  for select to authenticated using (user_id = auth.uid());

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 3. Row level security: everyone reads visible products, only admins write ----
alter table public.products enable row level security;

drop policy if exists "anyone reads visible products" on public.products;
create policy "anyone reads visible products" on public.products
  for select to anon, authenticated using (visible or public.is_admin());

drop policy if exists "admins add products" on public.products;
create policy "admins add products" on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admins edit products" on public.products;
create policy "admins edit products" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins delete products" on public.products;
create policy "admins delete products" on public.products
  for delete to authenticated using (public.is_admin());

-- 4. Photo storage ---------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true;

drop policy if exists "admins upload product images" on storage.objects;
create policy "admins upload product images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admins replace product images" on storage.objects;
create policy "admins replace product images" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admins delete product images" on storage.objects;
create policy "admins delete product images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- 5. Live updates: lets open browsers refresh the moment a product changes ---------
do $$
begin
  alter publication supabase_realtime add table public.products;
exception when duplicate_object then null;
end $$;

-- 6. Make the owner an admin (edit the email, then run) ------------------------------
insert into public.admins (user_id)
select id from auth.users where email = 'CLIENT_EMAIL_HERE'
on conflict do nothing;

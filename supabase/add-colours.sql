-- Adds colour options to products.
-- Run ONCE in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Only needed if you already ran setup.sql before colours were added. It is safe to run twice.
alter table public.products
  add column if not exists colors jsonb not null default '[]'::jsonb;

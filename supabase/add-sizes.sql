-- Adds size options (each with its own price) to products.
-- Run ONCE in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Only needed if you already ran setup.sql before sizes were added. It is safe to run twice.
alter table public.products
  add column if not exists sizes jsonb not null default '[]'::jsonb;

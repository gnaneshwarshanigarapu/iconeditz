-- Migration 023: Add drive_url column to public.products and public.orders
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS drive_url text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS drive_url text;
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS drive_url text;

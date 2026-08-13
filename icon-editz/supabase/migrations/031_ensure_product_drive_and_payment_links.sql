-- Migration 031: Ensure drive_url, payment_link, and razorpay fields exist on public.products, public.orders, and public.order_items.
-- Additive only. Preserves all existing tables and product rows.

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS drive_url text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS payment_link text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_id text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_url text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_status text DEFAULT 'created';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_created_at timestamptz;

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS drive_url text;
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS drive_url text;

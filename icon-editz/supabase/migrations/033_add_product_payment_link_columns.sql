-- The production products table already uses zip_path for private downloads.
-- Add only the missing canonical Razorpay fields; this is additive and does
-- not change existing products, payment URLs, or download URLs.
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS payment_link_url text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS payment_link_id text;

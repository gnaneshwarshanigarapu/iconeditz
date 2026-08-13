-- Migration 032: Normalize product payment links and drive URL fields safely
-- Ensure canonical columns (payment_link_url, payment_link_id) and legacy columns exist on public.products

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS payment_link_url text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS payment_link_id text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS payment_link text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_url text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_id text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS drive_url text;

-- Sync existing payment link values into payment_link_url if null
UPDATE public.products
SET payment_link_url = COALESCE(payment_link_url, payment_link, razorpay_payment_link_url)
WHERE payment_link_url IS NULL AND (payment_link IS NOT NULL OR razorpay_payment_link_url IS NOT NULL);

-- Sync existing payment link IDs into payment_link_id if null
UPDATE public.products
SET payment_link_id = COALESCE(payment_link_id, razorpay_payment_link_id)
WHERE payment_link_id IS NULL AND razorpay_payment_link_id IS NOT NULL;

-- Backfill legacy columns from canonical columns for total backward compatibility
UPDATE public.products
SET payment_link = COALESCE(payment_link, payment_link_url),
    razorpay_payment_link_url = COALESCE(razorpay_payment_link_url, payment_link_url),
    razorpay_payment_link_id = COALESCE(razorpay_payment_link_id, payment_link_id)
WHERE payment_link_url IS NOT NULL;

-- Migration 036: Add product tracking fields to payment_attempts
ALTER TABLE public.payment_attempts ADD COLUMN IF NOT EXISTS product_id uuid;
ALTER TABLE public.payment_attempts ADD COLUMN IF NOT EXISTS product_name text;

NOTIFY pgrst, 'reload schema';

-- Migration 030: Add extended product fields for gallery layout, video options, LUT before/after, and Razorpay payment link fields.
-- Additive migration only. Preserves all existing product tables and data.

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS main_image text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS benefits jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS gallery_layout text DEFAULT 'three-card-grid';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS video_type text DEFAULT 'none';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS video_thumbnail_url text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS before_image text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS after_image text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_id text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_url text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_status text DEFAULT 'created';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS razorpay_payment_link_created_at timestamptz;

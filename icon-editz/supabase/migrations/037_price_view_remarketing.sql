-- Migration 037: Price-View Remarketing & Intent Tracking System
-- Additive migration for tracking product views, intent scores, campaigns, and attribution

-- 1. Ensure customers table has opt-in consent fields
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS email_opt_in boolean DEFAULT true;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS whatsapp_opt_in boolean DEFAULT true;

-- 2. Ensure orders table has marketing attribution columns
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS campaign_id uuid;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS coupon_id uuid;

-- 3. Create public.product_views table
CREATE TABLE IF NOT EXISTS public.product_views (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_email text,
    customer_phone text,
    product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
    product_name text NOT NULL,
    price numeric(12,2) NOT NULL DEFAULT 0,
    session_id text NOT NULL,
    view_count integer NOT NULL DEFAULT 1,
    intent_score integer NOT NULL DEFAULT 10,
    last_event text NOT NULL DEFAULT 'product_view',
    cart_status text NOT NULL DEFAULT 'viewed', -- viewed, added, checkout_started, purchased
    purchased boolean NOT NULL DEFAULT false,
    first_viewed_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    last_viewed_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create public.remarketing_campaigns table
CREATE TABLE IF NOT EXISTS public.remarketing_campaigns (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    target_type text NOT NULL DEFAULT 'product_viewers', -- individual, bulk, product_viewers, high_intent, checkout_abandoners
    product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
    coupon_id uuid REFERENCES public.coupons(id) ON DELETE SET NULL,
    discount_text text,
    channel text NOT NULL DEFAULT 'whatsapp', -- whatsapp, email, both
    message_template text,
    total_targeted integer NOT NULL DEFAULT 0,
    sent_count integer NOT NULL DEFAULT 0,
    delivered_count integer NOT NULL DEFAULT 0,
    read_count integer NOT NULL DEFAULT 0,
    click_count integer NOT NULL DEFAULT 0,
    redemption_count integer NOT NULL DEFAULT 0,
    orders_count integer NOT NULL DEFAULT 0,
    revenue_generated numeric(12,2) NOT NULL DEFAULT 0,
    status text NOT NULL DEFAULT 'active', -- draft, active, completed, cancelled
    created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Create public.remarketing_logs table
CREATE TABLE IF NOT EXISTS public.remarketing_logs (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    campaign_id uuid REFERENCES public.remarketing_campaigns(id) ON DELETE CASCADE,
    customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
    customer_email text,
    customer_phone text,
    product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
    coupon_id uuid REFERENCES public.coupons(id) ON DELETE SET NULL,
    coupon_code text,
    channel text NOT NULL DEFAULT 'whatsapp',
    status text NOT NULL DEFAULT 'sent', -- sent, delivered, read, clicked, converted, failed
    sent_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    converted_at timestamp with time zone,
    order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
    revenue numeric(12,2) NOT NULL DEFAULT 0,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Performance indexes
CREATE INDEX IF NOT EXISTS product_views_product_idx ON public.product_views(product_id);
CREATE INDEX IF NOT EXISTS product_views_email_idx ON public.product_views(customer_email);
CREATE INDEX IF NOT EXISTS product_views_session_idx ON public.product_views(session_id);
CREATE INDEX IF NOT EXISTS product_views_intent_idx ON public.product_views(intent_score DESC);
CREATE INDEX IF NOT EXISTS remarketing_logs_campaign_idx ON public.remarketing_logs(campaign_id);
CREATE INDEX IF NOT EXISTS remarketing_logs_email_idx ON public.remarketing_logs(customer_email);

-- 7. Security RLS Enable & Service Role Policies
ALTER TABLE public.product_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.remarketing_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.remarketing_logs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow server full access on product_views') THEN
        CREATE POLICY "Allow server full access on product_views" ON public.product_views FOR ALL USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow server full access on remarketing_campaigns') THEN
        CREATE POLICY "Allow server full access on remarketing_campaigns" ON public.remarketing_campaigns FOR ALL USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow server full access on remarketing_logs') THEN
        CREATE POLICY "Allow server full access on remarketing_logs" ON public.remarketing_logs FOR ALL USING (true);
    END IF;
END $$;

-- 027_caption_system.sql
-- Migration for AI Tanglish Caption Generator tables, functions, and RLS policies

CREATE TABLE IF NOT EXISTS public.caption_plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    price NUMERIC NOT NULL,
    credits INTEGER NOT NULL,
    popular BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO public.caption_plans (id, name, price, credits, popular) VALUES
    ('free', 'Free Trial', 0, 3, FALSE),
    ('starter', 'Starter', 199, 10, FALSE),
    ('creator', 'Creator', 499, 30, TRUE),
    ('pro_creator', 'Pro Creator', 899, 75, FALSE),
    ('studio', 'Studio', 1499, 200, FALSE)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    price = EXCLUDED.price,
    credits = EXCLUDED.credits,
    popular = EXCLUDED.popular;

CREATE TABLE IF NOT EXISTS public.caption_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    free_credits INTEGER NOT NULL DEFAULT 3,
    paid_credits INTEGER NOT NULL DEFAULT 0,
    reserved_credits INTEGER NOT NULL DEFAULT 0,
    total_used INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.caption_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    video_name TEXT,
    video_size BIGINT,
    video_duration NUMERIC,
    platform TEXT,
    style TEXT,
    spoken_language TEXT,
    caption_language TEXT,
    main_caption TEXT,
    short_caption TEXT,
    hook TEXT,
    cta TEXT,
    hashtags JSONB DEFAULT '[]'::jsonb,
    status TEXT DEFAULT 'completed',
    error_code TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.caption_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    plan_id TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    credits INTEGER NOT NULL,
    razorpay_order_id TEXT NOT NULL UNIQUE,
    razorpay_payment_id TEXT,
    razorpay_signature TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_caption_generations_user_id ON public.caption_generations(user_id);
CREATE INDEX IF NOT EXISTS idx_caption_generations_created_at ON public.caption_generations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_caption_orders_user_id ON public.caption_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_caption_orders_razorpay_order_id ON public.caption_orders(razorpay_order_id);

-- RLS ENABLEMENT
ALTER TABLE public.caption_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caption_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caption_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caption_orders ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Public read caption_plans" ON public.caption_plans;
    CREATE POLICY "Public read caption_plans" ON public.caption_plans FOR SELECT USING (true);

    DROP POLICY IF EXISTS "User select own caption_usage" ON public.caption_usage;
    CREATE POLICY "User select own caption_usage" ON public.caption_usage FOR SELECT USING (auth.uid() = user_id);

    DROP POLICY IF EXISTS "User select own caption_generations" ON public.caption_generations;
    CREATE POLICY "User select own caption_generations" ON public.caption_generations FOR SELECT USING (auth.uid() = user_id);

    DROP POLICY IF EXISTS "User delete own caption_generations" ON public.caption_generations;
    CREATE POLICY "User delete own caption_generations" ON public.caption_generations FOR DELETE USING (auth.uid() = user_id);

    DROP POLICY IF EXISTS "User select own caption_orders" ON public.caption_orders;
    CREATE POLICY "User select own caption_orders" ON public.caption_orders FOR SELECT USING (auth.uid() = user_id);
END $$;

-- STORED PROCEDURES FOR ATOMIC CREDIT MANAGEMENT

CREATE OR REPLACE FUNCTION public.initialize_caption_user(p_user_id UUID)
RETURNS void AS $$
BEGIN
    INSERT INTO public.caption_usage (user_id, free_credits, paid_credits, reserved_credits, total_used)
    VALUES (p_user_id, 3, 0, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.consume_caption_credit(p_user_id UUID)
RETURNS TABLE(success BOOLEAN, message TEXT, available_credits INTEGER) AS $$
DECLARE
    v_usage RECORD;
    v_available INTEGER;
BEGIN
    -- Initialize if user does not exist yet
    PERFORM public.initialize_caption_user(p_user_id);

    -- Row level lock
    SELECT * INTO v_usage
    FROM public.caption_usage
    WHERE user_id = p_user_id
    FOR UPDATE;

    v_available := (v_usage.free_credits + v_usage.paid_credits) - v_usage.reserved_credits;

    IF v_available <= 0 THEN
        RETURN QUERY SELECT FALSE, 'Insufficient credits remaining'::TEXT, 0::INTEGER;
        RETURN;
    END IF;

    -- Increment reserved_credits atomically
    UPDATE public.caption_usage
    SET reserved_credits = reserved_credits + 1,
        updated_at = NOW()
    WHERE user_id = p_user_id;

    RETURN QUERY SELECT TRUE, 'Credit reserved successfully'::TEXT, (v_available - 1)::INTEGER;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.finalize_caption_credit(p_user_id UUID)
RETURNS void AS $$
DECLARE
    v_usage RECORD;
BEGIN
    SELECT * INTO v_usage
    FROM public.caption_usage
    WHERE user_id = p_user_id
    FOR UPDATE;

    IF v_usage IS NULL THEN
        RETURN;
    END IF;

    IF v_usage.free_credits > 0 THEN
        UPDATE public.caption_usage
        SET free_credits = free_credits - 1,
            reserved_credits = GREATEST(0, reserved_credits - 1),
            total_used = total_used + 1,
            updated_at = NOW()
        WHERE user_id = p_user_id;
    ELSE
        UPDATE public.caption_usage
        SET paid_credits = GREATEST(0, paid_credits - 1),
            reserved_credits = GREATEST(0, reserved_credits - 1),
            total_used = total_used + 1,
            updated_at = NOW()
        WHERE user_id = p_user_id;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.release_caption_credit(p_user_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE public.caption_usage
    SET reserved_credits = GREATEST(0, reserved_credits - 1),
        updated_at = NOW()
    WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

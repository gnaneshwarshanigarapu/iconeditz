-- Migration 026: same additive payment-attempt columns previously authored
-- under duplicate version 023. This unique version lets Supabase record it
-- after the existing remote 023 migration without changing database data.
ALTER TABLE public.payment_attempts ADD COLUMN IF NOT EXISTS gateway_error_code TEXT;
ALTER TABLE public.payment_attempts ADD COLUMN IF NOT EXISTS gateway_error_description TEXT;
ALTER TABLE public.payment_attempts ADD COLUMN IF NOT EXISTS webhook_event TEXT;
ALTER TABLE public.payment_attempts ADD COLUMN IF NOT EXISTS retry_count INTEGER DEFAULT 1;
ALTER TABLE public.payment_attempts ADD COLUMN IF NOT EXISTS recovery_email_sent BOOLEAN DEFAULT false;

NOTIFY pgrst, 'reload schema';

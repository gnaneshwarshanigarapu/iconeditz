-- Migration 029: Fix orders RLS policy, is_admin function, and performance indexes

-- 1. Ensure public.is_admin() supports all admin roles (super_admin, admin, editor, support)
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') IN ('admin', 'super_admin', 'editor', 'support')
      OR coalesce(auth.jwt() -> 'user_metadata' ->> 'role', '') IN ('admin', 'super_admin', 'editor', 'support')
      OR EXISTS (
        SELECT 1 FROM public.admins
        WHERE user_id = auth.uid()
          AND status = 'active'
          AND deleted_at IS NULL
      );
$$;

-- 2. Performance indexes on orders table for fast lookup
CREATE INDEX IF NOT EXISTS idx_orders_razorpay_order_id ON public.orders(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_razorpay_payment_id ON public.orders(razorpay_payment_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON public.orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status_created ON public.orders(payment_status, created_at DESC);

-- 3. Ensure RLS policies on orders, order_items, and payment_attempts allow admin_manage
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS admin_manage ON public.orders;
CREATE POLICY admin_manage ON public.orders FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS admin_manage ON public.order_items;
CREATE POLICY admin_manage ON public.order_items FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS admin_manage ON public.payment_attempts;
CREATE POLICY admin_manage ON public.payment_attempts FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Customer select own orders policy
DROP POLICY IF EXISTS customer_select_own_orders ON public.orders;
CREATE POLICY customer_select_own_orders ON public.orders FOR SELECT TO authenticated USING (user_id = auth.uid() OR customer_email = (SELECT email FROM auth.users WHERE id = auth.uid()));

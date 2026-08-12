-- Migration 028: Admin Management & Role System
-- Adds multi-role support (super_admin, admin, editor, support), audit logs, and security policies

CREATE TABLE IF NOT EXISTS public.admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'editor', 'support', 'content_admin', 'support_admin', 'finance_admin', 'ai_admin')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled', 'revoked')),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

-- Admin Audit Logs Table
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_user_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_admins_user_id ON public.admins(user_id);
CREATE INDEX IF NOT EXISTS idx_admins_role_status ON public.admins(role, status);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_actor ON public.admin_audit_logs(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at ON public.admin_audit_logs(created_at DESC);

-- Enable RLS
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Admins can view own admin record" ON public.admins;
CREATE POLICY "Admins can view own admin record" ON public.admins
  FOR SELECT USING (auth.uid() = user_id);

-- Restrict direct mutations to server-side service role execution
DROP POLICY IF EXISTS "Admins modification via server only" ON public.admins;
CREATE POLICY "Admins modification via server only" ON public.admins
  FOR INSERT WITH CHECK (false);

DROP POLICY IF EXISTS "Admins update via server only" ON public.admins;
CREATE POLICY "Admins update via server only" ON public.admins
  FOR UPDATE USING (false);

DROP POLICY IF EXISTS "Audit logs direct access blocked" ON public.admin_audit_logs;
CREATE POLICY "Audit logs direct access blocked" ON public.admin_audit_logs
  FOR ALL USING (false);


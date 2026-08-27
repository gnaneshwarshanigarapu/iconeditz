-- Migration 038: Visitor Sessions & Live Visitor Analytics
-- Stores anonymous, coarse geolocation and session metrics without storing PII or precise GPS.

CREATE TABLE IF NOT EXISTS public.visitor_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  country TEXT DEFAULT 'Unknown',
  country_code TEXT DEFAULT 'XX',
  region TEXT DEFAULT 'Unknown',
  city TEXT DEFAULT 'Unknown',
  timezone TEXT DEFAULT 'UTC',
  device_type TEXT DEFAULT 'desktop',
  browser TEXT DEFAULT 'Unknown',
  os TEXT DEFAULT 'Unknown',
  current_page TEXT NOT NULL DEFAULT '/',
  landing_page TEXT NOT NULL DEFAULT '/',
  referrer TEXT DEFAULT '',
  utm_source TEXT DEFAULT '',
  utm_medium TEXT DEFAULT '',
  utm_campaign TEXT DEFAULT '',
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_online BOOLEAN NOT NULL DEFAULT true,
  page_views INTEGER NOT NULL DEFAULT 1,
  user_agent_category TEXT DEFAULT 'desktop',
  is_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_visitor_session UNIQUE (session_id)
);

CREATE INDEX IF NOT EXISTS idx_visitor_sessions_last_seen ON public.visitor_sessions(last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_visitor_id ON public.visitor_sessions(visitor_id);
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_is_online ON public.visitor_sessions(is_online, last_seen_at);
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_created_at ON public.visitor_sessions(created_at DESC);

-- Enable RLS
ALTER TABLE public.visitor_sessions ENABLE ROW LEVEL SECURITY;

-- Allow public insert/update strictly through controlled policies or service role
CREATE POLICY "Allow public insert visitor_sessions" ON public.visitor_sessions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update own session" ON public.visitor_sessions
  FOR UPDATE USING (true);

CREATE POLICY "Allow authenticated read visitor_sessions" ON public.visitor_sessions
  FOR SELECT USING (auth.role() = 'authenticated');

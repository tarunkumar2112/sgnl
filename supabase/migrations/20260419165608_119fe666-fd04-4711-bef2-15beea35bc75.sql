-- Historical context log for SEC Rule 204-2 (5-year recordkeeping)
-- Captures AI-generated drafts, sequence sends, and manual outreach tied to a contact (profile) and/or firm.

CREATE TABLE public.historical_context (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  firm_id UUID REFERENCES public.firms(id) ON DELETE SET NULL,
  entry_type TEXT NOT NULL, -- 'ai_draft' | 'sequence_send' | 'manual_email' | 'intel_snapshot' | 'note'
  source TEXT NOT NULL DEFAULT 'system', -- e.g. 'AIDraftModal', 'execute-sequence-steps', 'send-email'
  subject TEXT,
  body TEXT,
  recipient_email TEXT,
  recipient_name TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_historical_context_profile ON public.historical_context(profile_id, created_at DESC);
CREATE INDEX idx_historical_context_firm ON public.historical_context(firm_id, created_at DESC);
CREATE INDEX idx_historical_context_type ON public.historical_context(entry_type);

ALTER TABLE public.historical_context ENABLE ROW LEVEL SECURITY;

-- All authenticated users can view (compliance/audit visibility)
CREATE POLICY "Authenticated users can view historical_context"
  ON public.historical_context FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated users and service role can insert (edge functions use service role)
CREATE POLICY "Authenticated users can insert historical_context"
  ON public.historical_context FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Anon role allowed to insert (for edge functions / webhooks running without user JWT)
CREATE POLICY "Anon can insert historical_context"
  ON public.historical_context FOR INSERT
  TO anon
  WITH CHECK (true);

-- No UPDATE/DELETE policies — records are immutable for compliance (5-year retention)

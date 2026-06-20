ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS calendar_event_id text,
  ADD COLUMN IF NOT EXISTS follow_up_due_at timestamp with time zone;

CREATE INDEX IF NOT EXISTS idx_leads_follow_up_due_at
  ON public.leads (follow_up_due_at)
  WHERE follow_up_due_at IS NOT NULL AND calendar_event_id IS NULL;
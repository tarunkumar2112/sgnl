ALTER TABLE public.leads DROP CONSTRAINT IF EXISTS leads_signal_status_check;
ALTER TABLE public.leads ADD CONSTRAINT leads_signal_status_check
  CHECK (signal_status IN ('pulsating','approved','in_sequence','nurtured','archived'));
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS nurtured_at timestamptz;
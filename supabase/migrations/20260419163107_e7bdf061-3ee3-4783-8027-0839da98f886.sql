ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'hnw';
CREATE INDEX IF NOT EXISTS idx_leads_category ON public.leads(category);
CREATE INDEX IF NOT EXISTS idx_leads_signal_status ON public.leads(signal_status);
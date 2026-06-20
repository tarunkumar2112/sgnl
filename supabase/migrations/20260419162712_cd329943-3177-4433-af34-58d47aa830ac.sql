ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS signal_status text NOT NULL DEFAULT 'pulsating',
  ADD COLUMN IF NOT EXISTS signal_reason text,
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS sequence_started_at timestamptz;

ALTER TABLE public.leads
  DROP CONSTRAINT IF EXISTS leads_signal_status_check;
ALTER TABLE public.leads
  ADD CONSTRAINT leads_signal_status_check
  CHECK (signal_status IN ('pulsating','approved','in_sequence','archived'));

CREATE INDEX IF NOT EXISTS idx_leads_signal_status ON public.leads(signal_status, created_at DESC);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view leads" ON public.leads;
DROP POLICY IF EXISTS "Authenticated users can insert leads" ON public.leads;
DROP POLICY IF EXISTS "Authenticated users can update leads" ON public.leads;

CREATE POLICY "Authenticated users can view leads"
  ON public.leads FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert leads"
  ON public.leads FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update leads"
  ON public.leads FOR UPDATE TO authenticated USING (true);

INSERT INTO public.leads (full_name, company, source_name, source_link, estimated_net_worth, signal_status, signal_reason)
SELECT * FROM (VALUES
  ('Margaret Chen','Cypress Wealth Partners','SEC Form ADV','https://adviserinfo.sec.gov',8500000::numeric,'pulsating','Liquidity Event'),
  ('David Okafor','Atlas Family Office','Form ADV Update','https://adviserinfo.sec.gov',25000000::numeric,'pulsating','Form ADV Update'),
  ('Sarah Lindqvist','Northgate Capital Advisors','LinkedIn','https://linkedin.com',3200000::numeric,'pulsating','Team Expansion'),
  ('Jonathan Reyes','Beacon Hill Wealth','Press Release','https://example.com',12000000::numeric,'pulsating','New Mandate Win'),
  ('Priya Anand','Summit Ridge Advisors','Internal Research',NULL,9800000::numeric,'pulsating','Allocation Review Cycle'),
  ('Marcus Webb','Lighthouse Family Office','News','https://example.com',45000000::numeric,'pulsating','Board Appointment')
) AS v(full_name, company, source_name, source_link, estimated_net_worth, signal_status, signal_reason)
WHERE NOT EXISTS (SELECT 1 FROM public.leads);
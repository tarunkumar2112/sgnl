
-- Table to store executive contacts discovered via Apollo People Search
CREATE TABLE public.firm_executives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id uuid NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  title text,
  email text,
  linkedin_url text,
  seniority text,
  department text,
  photo_url text,
  source text NOT NULL DEFAULT 'apollo',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_firm_executives_firm_id ON public.firm_executives(firm_id);

ALTER TABLE public.firm_executives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view firm_executives"
  ON public.firm_executives FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert firm_executives"
  ON public.firm_executives FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update firm_executives"
  ON public.firm_executives FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete firm_executives"
  ON public.firm_executives FOR DELETE TO authenticated USING (true);

-- Add sec_adv_data column to firm_intel for storing Form ADV details
ALTER TABLE public.firm_intel ADD COLUMN IF NOT EXISTS sec_registration_status text;
ALTER TABLE public.firm_intel ADD COLUMN IF NOT EXISTS sec_crd text;
ALTER TABLE public.firm_intel ADD COLUMN IF NOT EXISTS sec_num_accounts integer;
ALTER TABLE public.firm_intel ADD COLUMN IF NOT EXISTS executives_found integer DEFAULT 0;


CREATE TABLE public.fund_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  subtitle TEXT,
  strategy_aum TEXT,
  inception TEXT,
  minimum TEXT,
  annualized_itd NUMERIC,
  total_invested NUMERIC DEFAULT 0,
  audio_url TEXT,
  audio_duration TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.fund_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view fund_reports"
  ON public.fund_reports FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert fund_reports"
  ON public.fund_reports FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update fund_reports"
  ON public.fund_reports FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete fund_reports"
  ON public.fund_reports FOR DELETE TO authenticated USING (true);

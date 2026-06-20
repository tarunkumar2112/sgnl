
CREATE TABLE public.firms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  crd TEXT NOT NULL DEFAULT '',
  aum BIGINT NOT NULL DEFAULT 0,
  aum_display TEXT NOT NULL DEFAULT '',
  custodian TEXT NOT NULL DEFAULT '',
  tier INTEGER NOT NULL DEFAULT 2,
  city TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT '',
  advisor_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Prospect',
  last_contacted DATE,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.firms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view firms"
  ON public.firms FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert firms"
  ON public.firms FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update firms"
  ON public.firms FOR UPDATE
  TO authenticated
  USING (true);

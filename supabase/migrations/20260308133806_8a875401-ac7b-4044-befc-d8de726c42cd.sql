
CREATE TABLE public.firm_intel (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_id uuid NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
  stance text,
  uses_alternatives boolean,
  recent_sentiment text,
  kpc_hook text,
  red_flags text,
  raw_analysis text,
  blog_posts_analyzed integer DEFAULT 0,
  analyzed_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (firm_id)
);

ALTER TABLE public.firm_intel ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view firm_intel"
  ON public.firm_intel FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert firm_intel"
  ON public.firm_intel FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update firm_intel"
  ON public.firm_intel FOR UPDATE TO authenticated
  USING (true);

CREATE TRIGGER update_firm_intel_updated_at
  BEFORE UPDATE ON public.firm_intel
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

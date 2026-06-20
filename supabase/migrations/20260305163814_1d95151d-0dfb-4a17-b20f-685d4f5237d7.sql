CREATE TABLE public.compliance_attestations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES public.profiles(id),
  policy_key TEXT NOT NULL,
  policy_title TEXT NOT NULL,
  attested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(profile_id, policy_key)
);

ALTER TABLE public.compliance_attestations ENABLE ROW LEVEL SECURITY;

-- Everyone authenticated can read attestations
CREATE POLICY "Authenticated users can view attestations"
  ON public.compliance_attestations FOR SELECT
  TO authenticated
  USING (true);

-- Users can insert their own attestations
CREATE POLICY "Users can attest for themselves"
  ON public.compliance_attestations FOR INSERT
  TO authenticated
  WITH CHECK (profile_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

-- Audit trigger
CREATE TRIGGER audit_compliance_attestations
  AFTER INSERT OR UPDATE OR DELETE ON public.compliance_attestations
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();
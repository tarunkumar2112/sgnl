-- 1. Add 'superuser' to role constraint on profiles
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check 
  CHECK (role IN ('admin', 'senior_sales', 'junior_sales', 'superuser'));

-- 2. Add archived_at to deals (soft delete)
ALTER TABLE public.deals ADD COLUMN archived_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
ALTER TABLE public.deals ADD COLUMN archived_by UUID REFERENCES public.profiles(id) DEFAULT NULL;

-- 3. Create distributions table (collateral sent to advisors)
CREATE TABLE public.distributions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_name TEXT NOT NULL,
  advisor_name TEXT NOT NULL,
  firm_name TEXT NOT NULL,
  sent_by UUID REFERENCES public.profiles(id),
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_by UUID REFERENCES public.profiles(id) DEFAULT NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
  review_notes TEXT DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.distributions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view distributions"
  ON public.distributions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert distributions they sent"
  ON public.distributions FOR INSERT
  TO authenticated
  WITH CHECK (sent_by IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

-- Security definer function to check superuser role
CREATE OR REPLACE FUNCTION public.is_superuser(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = _user_id AND role = 'superuser'
  )
$$;

-- Only superusers can update distributions (for review sign-off)
CREATE POLICY "Superusers can review distributions"
  ON public.distributions FOR UPDATE
  TO authenticated
  USING (public.is_superuser(auth.uid()));

-- Attach audit trigger to distributions
CREATE TRIGGER audit_distributions
  AFTER INSERT OR UPDATE OR DELETE ON public.distributions
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

-- Add timestamp trigger to distributions
CREATE TRIGGER update_distributions_updated_at
  BEFORE UPDATE ON public.distributions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
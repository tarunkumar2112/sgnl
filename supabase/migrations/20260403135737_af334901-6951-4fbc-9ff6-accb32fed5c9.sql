
-- Create investor_type enum
CREATE TYPE public.investor_type AS ENUM ('direct', 'advised');

-- Create investors table
CREATE TABLE public.investors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  investor_type public.investor_type NOT NULL DEFAULT 'direct',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT NULL,
  aum BIGINT NOT NULL DEFAULT 0,
  aum_display TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Active',
  notes TEXT DEFAULT NULL,
  advisor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL DEFAULT NULL,
  firm_id UUID REFERENCES public.firms(id) ON DELETE SET NULL DEFAULT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL DEFAULT NULL,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.investors ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Authenticated users can view investors"
  ON public.investors FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Admins can insert investors"
  ON public.investors FOR INSERT TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update investors"
  ON public.investors FOR UPDATE TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can delete investors"
  ON public.investors FOR DELETE TO authenticated
  USING (is_admin(auth.uid()));

-- Updated_at trigger
CREATE TRIGGER update_investors_updated_at
  BEFORE UPDATE ON public.investors
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

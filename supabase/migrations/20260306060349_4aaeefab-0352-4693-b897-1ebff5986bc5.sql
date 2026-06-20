
-- Direct Clients table
CREATE TABLE public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  aum bigint NOT NULL DEFAULT 0,
  aum_display text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Active',
  notes text,
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view clients" ON public.clients FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert clients" ON public.clients FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update clients" ON public.clients FOR UPDATE TO authenticated USING (true);

-- Family Offices table
CREATE TABLE public.family_offices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  office_name text NOT NULL,
  primary_contact text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  aum bigint NOT NULL DEFAULT 0,
  aum_display text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Active',
  notes text,
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.family_offices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view family_offices" ON public.family_offices FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert family_offices" ON public.family_offices FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update family_offices" ON public.family_offices FOR UPDATE TO authenticated USING (true);

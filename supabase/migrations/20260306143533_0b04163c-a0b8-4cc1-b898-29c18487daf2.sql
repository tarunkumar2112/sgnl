
CREATE TABLE public.collateral (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'General',
  pdf_url text,
  native_route text,
  status text NOT NULL DEFAULT 'active',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.collateral ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view collateral"
  ON public.collateral FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert collateral"
  ON public.collateral FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update collateral"
  ON public.collateral FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can delete collateral"
  ON public.collateral FOR DELETE
  TO authenticated
  USING (true);

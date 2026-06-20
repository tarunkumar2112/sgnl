
CREATE TABLE public.apollo_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL,
  sequence_id text NOT NULL,
  sequence_name text NOT NULL,
  enrolled_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (profile_id, sequence_id)
);

ALTER TABLE public.apollo_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view enrollments"
  ON public.apollo_enrollments FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert enrollments"
  ON public.apollo_enrollments FOR INSERT TO authenticated
  WITH CHECK (true);

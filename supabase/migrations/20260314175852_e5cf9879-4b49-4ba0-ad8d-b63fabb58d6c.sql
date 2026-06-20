
-- 1. email_sequences: the sequence definition
CREATE TABLE public.email_sequences (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft',
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. email_sequence_steps: individual steps in a sequence
CREATE TABLE public.email_sequence_steps (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sequence_id uuid NOT NULL REFERENCES public.email_sequences(id) ON DELETE CASCADE,
  step_order integer NOT NULL DEFAULT 1,
  subject text NOT NULL DEFAULT '',
  body_template text NOT NULL DEFAULT '',
  delay_days integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. email_sequence_enrollments: contacts enrolled in sequences
CREATE TABLE public.email_sequence_enrollments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sequence_id uuid NOT NULL REFERENCES public.email_sequences(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL REFERENCES public.profiles(id),
  status text NOT NULL DEFAULT 'active',
  current_step integer NOT NULL DEFAULT 1,
  apollo_contact_id text,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(sequence_id, contact_id)
);

-- 4. email_sequence_events: tracking events (sent, opened, replied etc)
CREATE TABLE public.email_sequence_events (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  enrollment_id uuid NOT NULL REFERENCES public.email_sequence_enrollments(id) ON DELETE CASCADE,
  step_id uuid NOT NULL REFERENCES public.email_sequence_steps(id) ON DELETE CASCADE,
  event_type text NOT NULL DEFAULT 'sent',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.email_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_sequence_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_sequence_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_sequence_events ENABLE ROW LEVEL SECURITY;

-- RLS policies for email_sequences
CREATE POLICY "Authenticated users can view sequences" ON public.email_sequences FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert sequences" ON public.email_sequences FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update sequences" ON public.email_sequences FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete sequences" ON public.email_sequences FOR DELETE TO authenticated USING (true);

-- RLS policies for email_sequence_steps
CREATE POLICY "Authenticated users can view steps" ON public.email_sequence_steps FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert steps" ON public.email_sequence_steps FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update steps" ON public.email_sequence_steps FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete steps" ON public.email_sequence_steps FOR DELETE TO authenticated USING (true);

-- RLS policies for email_sequence_enrollments
CREATE POLICY "Authenticated users can view enrollments" ON public.email_sequence_enrollments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert enrollments" ON public.email_sequence_enrollments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update enrollments" ON public.email_sequence_enrollments FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete enrollments" ON public.email_sequence_enrollments FOR DELETE TO authenticated USING (true);

-- RLS policies for email_sequence_events
CREATE POLICY "Authenticated users can view events" ON public.email_sequence_events FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert events" ON public.email_sequence_events FOR INSERT TO authenticated WITH CHECK (true);

-- updated_at triggers
CREATE TRIGGER update_email_sequences_updated_at BEFORE UPDATE ON public.email_sequences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_email_sequence_steps_updated_at BEFORE UPDATE ON public.email_sequence_steps FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_email_sequence_enrollments_updated_at BEFORE UPDATE ON public.email_sequence_enrollments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

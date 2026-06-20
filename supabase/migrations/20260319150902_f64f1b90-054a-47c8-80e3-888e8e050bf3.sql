
CREATE TABLE public.email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_key text NOT NULL,
  name text NOT NULL DEFAULT 'Default',
  subject text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  email_style text NOT NULL DEFAULT 'designed',
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (item_key, name)
);

ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view email_templates"
  ON public.email_templates FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert email_templates"
  ON public.email_templates FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update email_templates"
  ON public.email_templates FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete email_templates"
  ON public.email_templates FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_email_templates_updated_at
  BEFORE UPDATE ON public.email_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

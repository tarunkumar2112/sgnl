-- API usage logs for daily budget tracking
CREATE TABLE public.api_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL DEFAULT 'analyze-firm',
  firm_id uuid REFERENCES public.firms(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.api_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view api_logs"
  ON public.api_logs FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert api_logs"
  ON public.api_logs FOR INSERT TO authenticated WITH CHECK (true);

-- App settings for configurable limits
CREATE TABLE public.app_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view app_settings"
  ON public.app_settings FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can upsert app_settings"
  ON public.app_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Seed the default daily limit
INSERT INTO public.app_settings (key, value) VALUES ('daily_analysis_limit', '20');
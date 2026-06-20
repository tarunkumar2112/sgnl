
-- Delivery tracking for fund update emails
CREATE TABLE public.fund_update_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fund_report_id uuid NOT NULL REFERENCES public.fund_reports(id) ON DELETE CASCADE,
  recipient_name text NOT NULL,
  recipient_email text NOT NULL,
  note text,
  generated_intro text,
  status text NOT NULL DEFAULT 'sent',
  email_status text,
  resend_message_id text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.fund_update_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view deliveries" ON public.fund_update_deliveries FOR SELECT USING (true);
CREATE POLICY "Anyone can insert deliveries" ON public.fund_update_deliveries FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update deliveries" ON public.fund_update_deliveries FOR UPDATE USING (true);

-- Share links with expiry tokens
CREATE TABLE public.fund_update_share_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_id uuid NOT NULL REFERENCES public.fund_update_deliveries(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  share_url text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.fund_update_share_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view share links" ON public.fund_update_share_links FOR SELECT USING (true);
CREATE POLICY "Anyone can insert share links" ON public.fund_update_share_links FOR INSERT WITH CHECK (true);

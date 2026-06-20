
-- Create client_statements table
CREATE TABLE public.client_statements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  investor_id UUID REFERENCES public.investors(id) ON DELETE CASCADE,
  formidium_id TEXT NOT NULL,
  period TEXT NOT NULL,
  file_path TEXT NOT NULL,
  beginning_nav NUMERIC,
  ending_nav NUMERIC,
  net_return NUMERIC,
  contributions NUMERIC,
  distributions NUMERIC,
  uploaded_by UUID REFERENCES public.profiles(id),
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(formidium_id, period)
);

-- Enable RLS
ALTER TABLE public.client_statements ENABLE ROW LEVEL SECURITY;

-- Authenticated users can view
CREATE POLICY "Authenticated users can view client_statements"
  ON public.client_statements FOR SELECT TO authenticated
  USING (true);

-- Admins can insert
CREATE POLICY "Admins can insert client_statements"
  ON public.client_statements FOR INSERT TO authenticated
  WITH CHECK (is_admin(auth.uid()));

-- Admins can update
CREATE POLICY "Admins can update client_statements"
  ON public.client_statements FOR UPDATE TO authenticated
  USING (is_admin(auth.uid()));

-- Admins can delete
CREATE POLICY "Admins can delete client_statements"
  ON public.client_statements FOR DELETE TO authenticated
  USING (is_admin(auth.uid()));

-- Create private storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('client-statements', 'client-statements', false);

-- Storage RLS: admins can upload
CREATE POLICY "Admins can upload client statements"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'client-statements' AND is_admin(auth.uid()));

-- Storage RLS: authenticated can read
CREATE POLICY "Authenticated can read client statements"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'client-statements');

-- Storage RLS: admins can delete
CREATE POLICY "Admins can delete client statements files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'client-statements' AND is_admin(auth.uid()));

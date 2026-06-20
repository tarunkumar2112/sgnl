
CREATE TABLE public.client_tax_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  investor_id UUID REFERENCES public.investors(id) ON DELETE CASCADE,
  formidium_id TEXT NOT NULL,
  tax_year INTEGER NOT NULL,
  document_type TEXT NOT NULL DEFAULT 'tax_estimate',
  file_path TEXT NOT NULL,
  uploaded_by UUID REFERENCES public.profiles(id),
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.client_tax_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view tax documents"
  ON public.client_tax_documents FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "Admins can insert tax documents"
  ON public.client_tax_documents FOR INSERT
  TO authenticated WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update tax documents"
  ON public.client_tax_documents FOR UPDATE
  TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Admins can delete tax documents"
  ON public.client_tax_documents FOR DELETE
  TO authenticated USING (is_admin(auth.uid()));

CREATE UNIQUE INDEX idx_tax_doc_unique ON public.client_tax_documents (formidium_id, tax_year, document_type);

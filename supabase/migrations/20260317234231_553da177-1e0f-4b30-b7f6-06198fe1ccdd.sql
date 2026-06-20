
CREATE TABLE public.kpc_news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  icon_key TEXT NOT NULL DEFAULT 'Newspaper',
  pinned BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.kpc_news ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view kpc_news"
  ON public.kpc_news FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert kpc_news"
  ON public.kpc_news FOR INSERT TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update kpc_news"
  ON public.kpc_news FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete kpc_news"
  ON public.kpc_news FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

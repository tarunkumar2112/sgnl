
CREATE TABLE public.investor_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investor_id UUID NOT NULL REFERENCES public.investors(id) ON DELETE CASCADE,
  statement_id UUID NOT NULL REFERENCES public.client_statements(id) ON DELETE CASCADE,
  fund_portfolio TEXT NOT NULL,
  allocation_pct NUMERIC NOT NULL DEFAULT 100,
  mtd_return NUMERIC,
  ytd_return NUMERIC,
  est_balance NUMERIC,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.investor_allocations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view allocations"
  ON public.investor_allocations FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Admins can insert allocations"
  ON public.investor_allocations FOR INSERT TO authenticated
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update allocations"
  ON public.investor_allocations FOR UPDATE TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can delete allocations"
  ON public.investor_allocations FOR DELETE TO authenticated
  USING (is_admin(auth.uid()));

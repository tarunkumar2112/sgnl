
-- Model Portfolios table (mirrors Prism schema)
CREATE TABLE public.model_portfolios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  portfolio_fit TEXT[] NOT NULL DEFAULT '{}',
  risk_level TEXT NOT NULL,
  target_return TEXT NOT NULL,
  icon_key TEXT NOT NULL DEFAULT 'PieChart',
  pdf_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Model Portfolio Allocations table
CREATE TABLE public.model_portfolio_allocations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  model_portfolio_id UUID NOT NULL REFERENCES public.model_portfolios(id) ON DELETE CASCADE,
  fund_name TEXT NOT NULL,
  strategy_slug TEXT NOT NULL,
  allocation_pct NUMERIC NOT NULL,
  target_return TEXT NOT NULL,
  category TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.model_portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.model_portfolio_allocations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view model_portfolios" ON public.model_portfolios FOR SELECT USING (true);
CREATE POLICY "Anyone can insert model_portfolios" ON public.model_portfolios FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update model_portfolios" ON public.model_portfolios FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete model_portfolios" ON public.model_portfolios FOR DELETE USING (true);

CREATE POLICY "Anyone can view model_portfolio_allocations" ON public.model_portfolio_allocations FOR SELECT USING (true);
CREATE POLICY "Anyone can insert model_portfolio_allocations" ON public.model_portfolio_allocations FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update model_portfolio_allocations" ON public.model_portfolio_allocations FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete model_portfolio_allocations" ON public.model_portfolio_allocations FOR DELETE USING (true);

ALTER TABLE public.firm_intel 
  ADD COLUMN IF NOT EXISTS lead_score integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS perplexity_summary text,
  ADD COLUMN IF NOT EXISTS mentions_private_credit boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS mentions_passive_only boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS investment_committee text,
  ADD COLUMN IF NOT EXISTS target_urls_scraped text[];
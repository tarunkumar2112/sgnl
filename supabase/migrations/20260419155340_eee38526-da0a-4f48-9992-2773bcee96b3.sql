ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS net_worth bigint,
  ADD COLUMN IF NOT EXISTS source_metadata jsonb;
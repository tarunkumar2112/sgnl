ALTER TABLE public.firms 
  ADD COLUMN IF NOT EXISTS alts_exposure text DEFAULT '',
  ADD COLUMN IF NOT EXISTS num_clients text DEFAULT '',
  ADD COLUMN IF NOT EXISTS adv_notes text DEFAULT '';
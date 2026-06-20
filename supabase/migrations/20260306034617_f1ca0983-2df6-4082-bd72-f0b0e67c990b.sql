
-- Add hubspot_id columns for deduplication
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS hubspot_id text UNIQUE;
ALTER TABLE public.firms ADD COLUMN IF NOT EXISTS hubspot_id text UNIQUE;

-- Add hubspot_synced_at for tracking last sync
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS hubspot_synced_at timestamptz;
ALTER TABLE public.firms ADD COLUMN IF NOT EXISTS hubspot_synced_at timestamptz;


-- Step 1: Add new enum values only
ALTER TYPE public.contact_type ADD VALUE IF NOT EXISTS 'wealth_advisor';
ALTER TYPE public.contact_type ADD VALUE IF NOT EXISTS 'prospect_advisor';
ALTER TYPE public.contact_type ADD VALUE IF NOT EXISTS 'family_office';
ALTER TYPE public.contact_type ADD VALUE IF NOT EXISTS 'friend_of_firm';

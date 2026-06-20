
-- Add contact_type enum and column to profiles
CREATE TYPE public.contact_type AS ENUM ('ria_advisor', 'lp_investor', 'fund_contact');

ALTER TABLE public.profiles
ADD COLUMN contact_type public.contact_type NOT NULL DEFAULT 'ria_advisor';


-- Function to auto-create a Prospecting deal when first outreach happens
-- Deduplicates by checking if an active deal already exists for this advisor+firm combo
CREATE OR REPLACE FUNCTION public.auto_create_prospecting_deal(
  _advisor_name TEXT,
  _firm_name TEXT,
  _fund TEXT DEFAULT 'TBD',
  _advisor_email TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _existing_id UUID;
  _new_id UUID;
BEGIN
  -- Check if an active (non-archived) deal already exists for this advisor+firm
  SELECT id INTO _existing_id
  FROM public.deals
  WHERE advisor_name = _advisor_name
    AND firm_name = _firm_name
    AND archived_at IS NULL
  LIMIT 1;

  -- If deal exists, return its id (no-op)
  IF _existing_id IS NOT NULL THEN
    RETURN _existing_id;
  END IF;

  -- Create a new Prospecting deal
  INSERT INTO public.deals (advisor_name, firm_name, fund, amount, stage, probability, last_activity)
  VALUES (_advisor_name, _firm_name, _fund, '$0', 'Prospecting', 10, 'Auto-created from first outreach')
  RETURNING id INTO _new_id;

  RETURN _new_id;
END;
$$;

-- Function to auto-advance a deal from Prospecting to Engaged on email engagement
CREATE OR REPLACE FUNCTION public.auto_advance_deal_on_engagement(
  _recipient_email TEXT,
  _event_type TEXT DEFAULT 'open'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _advisor_name TEXT;
  _firm_name TEXT;
BEGIN
  -- Look up the advisor name from profiles by email
  SELECT p.full_name, COALESCE(f.name, '')
  INTO _advisor_name, _firm_name
  FROM public.profiles p
  LEFT JOIN public.firms f ON f.id = p.firm_id
  WHERE p.email = _recipient_email
  LIMIT 1;

  IF _advisor_name IS NULL THEN
    RETURN; -- No matching profile
  END IF;

  -- Advance any Prospecting deal to Engaged for this advisor+firm
  UPDATE public.deals
  SET stage = 'Engaged',
      probability = 25,
      last_activity = 'Auto-advanced: recipient ' || _event_type || 'ed email',
      updated_at = now()
  WHERE advisor_name = _advisor_name
    AND firm_name = _firm_name
    AND stage = 'Prospecting'
    AND archived_at IS NULL;
END;
$$;

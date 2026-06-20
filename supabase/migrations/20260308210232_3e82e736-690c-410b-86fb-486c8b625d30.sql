
-- Helper functions for atomic increment of open/click counts
CREATE OR REPLACE FUNCTION public.increment_open_count(delivery_id uuid, opened_timestamp timestamptz)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE fund_update_deliveries
  SET open_count = open_count + 1,
      opened_at = COALESCE(opened_at, opened_timestamp),
      email_status = 'opened'
  WHERE id = delivery_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_click_count(delivery_id uuid, clicked_timestamp timestamptz)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE fund_update_deliveries
  SET click_count = click_count + 1,
      clicked_at = COALESCE(clicked_at, clicked_timestamp),
      email_status = 'clicked'
  WHERE id = delivery_id;
END;
$$;

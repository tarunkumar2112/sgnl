UPDATE public.deals SET fund = CASE stage
  WHEN 'Prospecting' THEN 'Signl Credit Fund II'
  WHEN 'Engaged' THEN 'Signl RE Fund IV'
  WHEN 'Reviewing' THEN 'Signl Infra Fund I'
  WHEN 'Committed' THEN 'Signl PIPEs Fund'
  WHEN 'Closed/Funded' THEN 'Signl Credit Fund II'
  ELSE 'Signl Credit Fund II'
END
WHERE archived_at IS NULL AND (fund = 'Signl' OR fund IS NULL OR fund = 'TBD');
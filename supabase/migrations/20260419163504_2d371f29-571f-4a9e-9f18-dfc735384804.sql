-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Remove existing job if present
DO $$
BEGIN
  PERFORM cron.unschedule('nurture-completed-leads-nightly');
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Schedule nightly sweep at 2:00 AM UTC
SELECT cron.schedule(
  'nurture-completed-leads-nightly',
  '0 2 * * *',
  $$
  SELECT net.http_post(
    url := 'https://qnopepgfmgtyhsndzqqj.supabase.co/functions/v1/nurture-completed-leads',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFub3BlcGdmbWd0eWhzbmR6cXFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU5MjY2ODcsImV4cCI6MjA5MTUwMjY4N30.0vlJgQVcsQrLn21FOaUPji9wOH1LnVVkwae9JVFbkIA"}'::jsonb,
    body := '{"scheduled": true}'::jsonb
  ) AS request_id;
  $$
);
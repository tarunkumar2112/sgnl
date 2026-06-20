-- SQL-editor-safe seed batch generated from export/05_seed_data.sql
-- Run after 01_schema.sql, 02_rls_and_grants.sql, 03_storage.sql, and 04_auth.sql.
-- Uses INSERT instead of COPY FROM stdin and is safe to retry via ON CONFLICT DO NOTHING.

SET statement_timeout = 0;
SET lock_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;
SET session_replication_role = replica;

-- Table: public.app_settings; rows 1-2 of 2
BEGIN;

INSERT INTO public.app_settings (key, value, updated_at) VALUES
  ('inspiration_video_url', 'https://youtu.be/bBs60R9qahI?si=2sQitKeJbKCtyFd4', '2026-06-16 11:46:46.538+00'),
  ('nurture_last_swept_at', '2026-06-19T02:00:04.870Z', '2026-06-19 02:00:04.87+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

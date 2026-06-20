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

-- Table: public.kpc_news; rows 1-3 of 3
BEGIN;

INSERT INTO public.kpc_news (id, title, body, category, icon_key, pinned, created_by, created_at, updated_at, audience) VALUES
  ('aad28539-c98d-47e8-a961-7db46e24f20b', 'Wimbledon Event - Hudson Yards', '', 'General', 'Newspaper', 'f', NULL, '2026-06-16 11:45:06.754547+00', '2026-06-16 11:45:06.754547+00', 'all'),
  ('8fa62238-5c68-49ca-a9f1-39298bd74596', 'US Tennis Open', '', 'General', 'Calendar', 'f', NULL, '2026-06-16 12:24:23.897277+00', '2026-06-16 12:24:23.897277+00', 'tier_1'),
  ('249d935f-f20d-4acc-963a-7253989dee35', 'Andrew Volz Pilates Class (CS Gym)', '', 'Announcement', 'Newspaper', 'f', NULL, '2026-06-16 14:03:27.368206+00', '2026-06-16 14:03:27.368206+00', 'open_invites')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

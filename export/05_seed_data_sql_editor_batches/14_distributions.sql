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

-- Table: public.distributions; rows 1-1 of 1
BEGIN;

INSERT INTO public.distributions (id, product_name, advisor_name, firm_name, sent_by, sent_at, reviewed_by, reviewed_at, review_notes, created_at, updated_at) VALUES
  ('f68f3146-d9b9-42e1-94f0-9a599ffbb54f', 'SGNL Investor Pitch (Updated)', 'Sean Westley', 'sean.westley@gmail.com', 'db9669ca-209a-4e03-99f6-0b2b415d422b', '2026-06-14 23:07:57.963011+00', NULL, NULL, NULL, '2026-06-14 23:07:57.963011+00', '2026-06-14 23:07:57.963011+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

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

-- Table: public.leads; rows 1-11 of 11
BEGIN;

INSERT INTO public.leads (id, created_at, full_name, email, company, estimated_net_worth, source_name, source_link, last_enriched_at, dnc_status, outreach_disclosure_sent, signal_status, signal_reason, approved_at, sequence_started_at, category, nurtured_at, calendar_event_id, follow_up_due_at) VALUES
  ('416d87d7-bb0e-43b4-8420-6b811eff0d4d', '2026-04-19 16:27:10.865688+00', 'Margaret Chen', NULL, 'Cypress Wealth Partners', '8500000', 'SEC Form ADV', 'https://adviserinfo.sec.gov', NULL, 'unknown', 'f', 'pulsating', 'Liquidity Event', NULL, NULL, 'hnw', NULL, NULL, NULL),
  ('00223cfe-b282-4ef7-88d8-24e4a697b8e3', '2026-04-19 16:27:10.865688+00', 'David Okafor', NULL, 'Atlas Family Office', '25000000', 'Form ADV Update', 'https://adviserinfo.sec.gov', NULL, 'unknown', 'f', 'pulsating', 'Form ADV Update', NULL, NULL, 'hnw', NULL, NULL, NULL),
  ('3387d21c-1994-449e-b6ad-c460d4d81ddd', '2026-04-19 16:27:10.865688+00', 'Sarah Lindqvist', NULL, 'Northgate Capital Advisors', '3200000', 'LinkedIn', 'https://linkedin.com', NULL, 'unknown', 'f', 'pulsating', 'Team Expansion', NULL, NULL, 'hnw', NULL, NULL, NULL),
  ('05ba6ff7-7a41-4610-9a98-285aece06e35', '2026-04-19 16:27:10.865688+00', 'Jonathan Reyes', NULL, 'Beacon Hill Wealth', '12000000', 'Press Release', 'https://example.com', NULL, 'unknown', 'f', 'pulsating', 'New Mandate Win', NULL, NULL, 'hnw', NULL, NULL, NULL),
  ('543aaf4b-5db2-43d4-9582-de4ec67128f4', '2026-04-19 16:27:10.865688+00', 'Priya Anand', NULL, 'Summit Ridge Advisors', '9800000', 'Internal Research', NULL, NULL, 'unknown', 'f', 'pulsating', 'Allocation Review Cycle', NULL, NULL, 'hnw', NULL, NULL, NULL),
  ('f048cfa7-4c84-4bc9-99c9-c1ff3292baeb', '2026-04-19 16:27:10.865688+00', 'Marcus Webb', NULL, 'Lighthouse Family Office', '45000000', 'News', 'https://example.com', NULL, 'unknown', 'f', 'pulsating', 'Board Appointment', NULL, NULL, 'hnw', NULL, NULL, NULL),
  ('1e19c0f5-54e0-4538-af2d-2229f1876f68', '2026-06-15 20:52:23.746279+00', 'Margaret Sinclair', 'msinclair@beaconwealth.com', 'Beacon Wealth Partners', '85000000', 'Apollo', NULL, NULL, 'unknown', 'f', 'pulsating', 'Opened evergreen fund overview 4x in 48 hours', NULL, NULL, 'Wealth Advisor', NULL, NULL, NULL),
  ('732de38e-bdd4-4e3e-aa36-fa1e7b03e071', '2026-06-15 20:52:23.746279+00', 'David Chen', 'dchen@meridiancap.com', 'Meridian Capital Advisors', '120000000', 'LinkedIn', NULL, NULL, 'unknown', 'f', 'pulsating', 'Clicked liquidity terms link twice this morning', NULL, NULL, 'Wealth Advisor', NULL, NULL, NULL),
  ('52e788cc-f931-4131-941b-2e8cfcc02f5d', '2026-06-15 20:52:23.746279+00', 'Priya Raman', 'praman@northstarfo.com', 'Northstar Family Office', '240000000', 'Referral', NULL, NULL, 'unknown', 'f', 'pulsating', 'Forwarded last update internally — flagged by SendGrid', NULL, NULL, 'Family Office', NULL, NULL, NULL),
  ('f388399b-be59-4f98-ac0b-f80648180880', '2026-06-15 20:52:23.746279+00', 'Thomas Whitaker', 'twhitaker@harborridge.com', 'Harbor Ridge Advisors', '45000000', 'Web', NULL, NULL, 'unknown', 'f', 'pulsating', 'Visited portfolio page 3x after recent outreach', NULL, NULL, 'Prospect Advisor', NULL, NULL, NULL),
  ('7fbd6d7b-937f-4e60-b800-4178c6f455c6', '2026-06-15 20:52:23.746279+00', 'Elena Vasquez', 'evasquez@cypressprivate.com', 'Cypress Private Wealth', '95000000', 'Apollo', NULL, NULL, 'unknown', 'f', 'pulsating', 'Replied requesting QP qualification details', NULL, NULL, 'Wealth Advisor', NULL, NULL, NULL)
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

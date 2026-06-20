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

-- Table: public.deals; rows 1-18 of 18
BEGIN;

INSERT INTO public.deals (id, firm_name, advisor_name, fund, amount, stage, last_activity, probability, owner_id, created_by, created_at, updated_at, archived_at, archived_by) VALUES
  ('634c7d1b-9d03-4b07-b1ea-a68a26dffc3b', 'Mariner Wealth Advisors', 'Devon Carter', 'Signl Credit Fund II', '$1.0M', 'Prospecting', '[DEMO] Awaiting reply', '10', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('492b1ac7-ef8e-4c4c-9b45-02f0c28613f4', 'Marshall Financial Group', 'Alexis Romero', 'Signl RE Fund IV', '$1.0M', 'Engaged', '[DEMO] Replied — wants more info', '25', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('6e634944-4597-449e-ac9c-f747727a528b', 'Intellectus, LLC', 'Marcus Chen', 'Signl RE Fund IV', '$1.25M', 'Engaged', '[DEMO] Call scheduled next week', '25', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('ce1a6af3-42ab-4771-90f8-dced5013cef0', 'ATLANTIC PRIVATE WEALTH, LLC', 'Hannah Brooks', 'Signl RE Fund IV', '$1.5M', 'Engaged', '[DEMO] Discovery call complete', '25', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('5d53583b-6d0c-4748-8139-09429432aed0', 'Luesink Stenstrom Financial', 'Ravi Patel', 'Signl Infra Fund I', '$1.5M', 'Reviewing', '[DEMO] Materials under review', '50', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('6a383296-a717-4e03-b3df-8538c99fbb2c', 'Standard Wealth', 'Sophia Nguyen', 'Signl Infra Fund I', '$2.0M', 'Reviewing', '[DEMO] Diligence in progress', '50', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('a3a7eeec-d657-49da-9543-90a26146408f', 'NORTHWEST FINANCIAL ADVISORS LLC', 'Tomás Rivera', 'Signl PIPEs Fund', '$1.0M', 'Committed', '[DEMO] Verbal commitment received', '75', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('0021d237-29e9-4591-beeb-c27aa8b9a98d', 'Aspen Wealth Management', 'Jordan Mills', 'Signl Credit Fund II', '$0.5M', 'Prospecting', '[DEMO] First outreach sent', '10', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('31181629-0aa9-46d6-a48f-3489b5b8baad', 'Aulestia Wealth Management, Inc.', 'Emily Watson', 'Signl Credit Fund II', '$0.5M', 'Closed/Funded', '[DEMO] Funded last week', '100', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('d5ed94cd-0acf-43f5-bdb6-896f45f954d0', 'Aspiriant', 'Priya Shah', 'Signl Credit Fund II', '$0.75M', 'Prospecting', '[DEMO] Intro email opened', '10', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('975f69a5-908b-46a1-81a2-d4a754fa797c', 'Summit Ridge Advisors', 'Olivia Park', 'Signl Credit Fund II', '$0.5M', 'Prospecting', 'Initial outreach sent', '10', NULL, NULL, '2026-06-15 20:36:22.233172+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('716129bd-e18c-4f7a-bf61-708cafa191fd', 'Cascade Wealth Partners', 'Liam Foster', 'Signl Credit Fund II', '$0.5M', 'Prospecting', 'Initial outreach sent', '10', NULL, NULL, '2026-06-15 20:36:22.233172+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('5d27259e-26be-4c06-90a7-52edca4b5440', 'Beacon Hill Capital', 'Maya Patel', 'Signl Credit Fund II', '$1.0M', 'Prospecting', 'Intro call scheduled', '10', NULL, NULL, '2026-06-15 20:36:22.233172+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('cee6e3e2-eee8-4f33-b78f-f57bbbc8bd2b', 'Granite Peak Advisors', 'Ethan Brooks', 'Signl Credit Fund II', '$1.0M', 'Prospecting', 'LinkedIn connection', '10', NULL, NULL, '2026-06-15 20:36:22.233172+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('a6190de9-5098-4593-9204-19052f0f9da2', 'Harbor Point Wealth', 'Noah Reyes', 'Signl RE Fund IV', '$1.5M', 'Engaged', 'Replied — interested in deck', '25', NULL, NULL, '2026-06-15 20:36:22.233172+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('c594a7fa-2ce1-45b2-a5b5-1e5ca5f69c86', 'Pinnacle West Advisors', 'Ava Lin', 'Signl RE Fund IV', '$1.5M', 'Engaged', 'Opened deck twice', '25', NULL, NULL, '2026-06-15 20:36:22.233172+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('74d44104-124f-447c-83d7-0a6caf20f778', 'Evergreen Wealth Group', 'Caleb Morgan', 'Signl Infra Fund I', '$1.5M', 'Reviewing', 'In due diligence', '50', NULL, NULL, '2026-06-15 20:36:22.233172+00', '2026-06-16 01:24:28.381127+00', NULL, NULL),
  ('933d26d5-258d-4488-8185-3666d1bfdcc7', 'Northstar Family Wealth', 'Sofia Greene', 'Signl Infra Fund I', '$1.5M', 'Reviewing', 'Reviewing PPM', '50', NULL, NULL, '2026-06-15 20:36:22.233172+00', '2026-06-16 01:24:28.381127+00', NULL, NULL)
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

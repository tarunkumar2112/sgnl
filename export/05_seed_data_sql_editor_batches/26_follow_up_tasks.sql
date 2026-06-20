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

-- Table: public.follow_up_tasks; rows 1-8 of 8
BEGIN;

INSERT INTO public.follow_up_tasks (id, delivery_id, trigger_type, recipient_name, recipient_email, sender_profile_id, note, due_date, done, completed_at, created_at) VALUES
  ('c24c29fa-1490-4b7f-befd-504746f39c0a', '58c80d1a-09bc-4bdb-8b6c-3d7fa15be972', 'manual', 'Hannah Brooks', 'hannah.brooks@demo-atlantic.test', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '[DEMO] Share Q3 perspective note', '2026-06-15', 'f', NULL, '2026-06-15 15:53:55.313656+00'),
  ('3f0dc6bb-3efc-401b-8d3a-7da18916ca03', '2ea32d3e-c449-49af-87c0-033b743cf721', 'open', 'Sophia Nguyen', 'sophia.nguyen@demo-standard.test', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '[DEMO] Nudge — no reply in 14 days', '2026-06-18', 'f', NULL, '2026-06-15 15:53:55.313656+00'),
  ('7b10c60f-dd8d-4f96-949d-84368a6dd9a7', 'f268a5ef-967e-40aa-a516-683eaba135f6', 'manual', 'Tomás Rivera', 'tomas.rivera@demo-northwest.test', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '[DEMO] Send subscription docs', '2026-06-19', 'f', NULL, '2026-06-15 15:53:55.313656+00'),
  ('b6f4c275-c25f-4852-936a-187cc89d26d3', '6d0dbff2-2e49-4b71-ab0c-960597c52177', 'open', 'Jordan Mills', 'jordan.mills@demo-aspen.test', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '[DEMO] Follow up — opened deck twice', '2026-06-12', 't', '2026-06-15 20:47:12.252+00', '2026-06-15 15:53:55.313656+00'),
  ('d52ed4c3-5bf5-4bf3-b55a-091a90892604', 'd3ef5c12-a187-4768-a57d-f1e5b331599d', 'click', 'Priya Shah', 'priya.shah@demo-aspiriant.test', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '[DEMO] Schedule intro call — clicked link', '2026-06-14', 't', '2026-06-15 20:47:13.765+00', '2026-06-15 15:53:55.313656+00'),
  ('6c201755-4ad5-44fb-94ba-c84cd63c4347', 'e92e0af6-152a-432b-ba97-fc2d9a645e6d', 'click', 'Alexis Romero', 'alexis.romero@demo-marshall.test', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '[DEMO] Send case study — high engagement', '2026-06-15', 't', '2026-06-15 20:47:16.029+00', '2026-06-15 15:53:55.313656+00'),
  ('900e2902-6324-441d-aaea-ce38b6104f4f', '8229d37d-6b42-4d56-aeb4-ad178555e60a', 'open', 'Marcus Chen', 'marcus.chen@demo-intellectus.test', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '[DEMO] Confirm Tuesday call', '2026-06-15', 't', '2026-06-15 20:47:21.066+00', '2026-06-15 15:53:55.313656+00'),
  ('1e567d24-bb95-4b27-b7e9-4df8b8a1abdf', '699b87ec-ef1c-450e-9d28-2177e0e5d651', 'click', 'Ravi Patel', 'ravi.patel@demo-luesink.test', 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '[DEMO] Check diligence questions', '2026-06-17', 't', '2026-06-15 20:47:30.376+00', '2026-06-15 15:53:55.313656+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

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

-- Table: public.api_logs; rows 601-619 of 619
BEGIN;

INSERT INTO public.api_logs (id, user_id, action, firm_id, created_at) VALUES
  ('a2f65233-a139-4daa-8a6d-14292f0b7930', NULL, 'build-firm-card', '150c09d3-1613-417b-ab41-97799b4e6821', '2026-04-20 13:11:54.477076+00'),
  ('37182dc6-2d79-4a06-a1e8-ddf926378e54', NULL, 'build-firm-card', '99fb604a-24c4-4eb9-84b9-bb8a006628e0', '2026-04-20 13:12:03.968591+00'),
  ('f23e7829-b373-4a8d-8b2d-5f494d395ef8', NULL, 'build-firm-card', '6f24d269-5ddc-4528-ac4d-93343e729c05', '2026-04-20 13:12:13.816344+00'),
  ('e5d0ca4d-fb73-4c2e-b0b3-66b1baf4f681', NULL, 'build-firm-card', 'c2b5703c-910b-4195-b4b5-af302d0104b9', '2026-04-20 13:12:30.156051+00'),
  ('d79f1dc8-19fc-4321-9c59-c33d4aa22d30', NULL, 'build-firm-card', '7aae796d-7ad0-480d-94d3-e111c31e7770', '2026-04-20 13:12:39.729614+00'),
  ('123a9621-e68e-4ab4-8ef8-3f22581408af', NULL, 'build-firm-card', 'ebe3dfb8-913b-4d59-be4f-9139e4c7cdd3', '2026-04-20 13:13:01.065725+00'),
  ('835323b3-f5f4-4535-91d0-fee4602ab92a', NULL, 'build-firm-card', 'd15a523a-1af6-4fb2-be2f-41611c268fff', '2026-04-20 13:13:12.276966+00'),
  ('b49cefcf-1886-482a-95b2-22ad8cf006fe', NULL, 'build-firm-card', '2ffdc772-b063-47af-8611-064d605cb9b8', '2026-04-20 13:13:23.910819+00'),
  ('75ee49db-2726-4ccb-877e-4b1a9de4124a', NULL, 'build-firm-card', 'ea5d4b70-4993-4705-ba83-0eb4388e5267', '2026-04-20 13:13:38.442377+00'),
  ('f9ebb85e-a3c4-466e-a4cd-df9a7060eefe', NULL, 'build-firm-card', '34cdd3d1-9462-41ba-96d9-98b944ad47e2', '2026-04-20 13:13:54.74853+00'),
  ('3491ae86-ffa3-4d89-ba6a-de699d3c591c', NULL, 'build-firm-card', '64e5c19e-0a65-4e53-a9ea-6f042eb337eb', '2026-04-20 13:14:07.845448+00'),
  ('6d05e697-1d33-4c27-a37b-57d9db2d9cbb', NULL, 'build-firm-card', '8b6182a3-f94c-4839-bae8-b5d1e71d1349', '2026-04-20 13:14:15.997272+00'),
  ('98a50947-d9b3-4e04-8044-43793e82d548', NULL, 'build-firm-card', 'abc4e0a1-fff3-4e29-a693-92530b3d3c19', '2026-04-20 13:14:26.349659+00'),
  ('c2430e81-079e-47f4-a3a0-049757418f2d', NULL, 'build-firm-card', '4a1989df-715b-4e20-ab0b-b3d67ba87561', '2026-04-20 13:14:35.384512+00'),
  ('4258907b-9d60-48ec-92e0-2e2b303368b2', NULL, 'build-firm-card', 'f7a8c011-dc1d-48c5-9e81-fdc0480e73e0', '2026-04-20 13:14:43.735832+00'),
  ('32be03a6-5cae-41f9-b1c7-c62d4dfb954c', NULL, 'build-firm-card', '7712f2a8-0678-44ad-8b8a-99e3706c4066', '2026-04-20 13:14:54.198076+00'),
  ('ef6f75bd-35e8-4de9-979b-446d7732ee0a', NULL, 'build-firm-card', '9303b96a-7549-41d2-bac3-cd3458931cb6', '2026-04-20 13:15:08.071368+00'),
  ('099e5eb5-c627-4f51-bc99-bb1329f863d1', NULL, 'build-firm-card', '61c3a2a1-c645-48e8-8c9f-425bf0f15428', '2026-04-20 13:15:21.369579+00'),
  ('371c74e9-807b-4da5-8182-fbb393951bf2', NULL, 'build-firm-card', 'e46e6b6a-82b2-4a1e-ace7-b98c148f787c', '2026-04-20 13:15:28.913041+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

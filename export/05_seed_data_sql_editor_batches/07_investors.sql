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

-- Table: public.investors; rows 1-21 of 21
BEGIN;

INSERT INTO public.investors (id, full_name, investor_type, email, phone, aum, aum_display, status, notes, advisor_id, firm_id, created_by, owner_id, created_at, updated_at, formidium_id, address) VALUES
  ('9b494132-720b-4f9d-b4f6-6438fae83d27', 'Whitney & Mark Harlan', 'advised', 'harlan.family@example.com', NULL, '2000000', '$2.0M', 'Active', NULL, 'a6683575-9ddd-4d0f-8313-08dd2c919d7a', 'aa80cedb-f754-400a-bc0e-9928caccdc73', NULL, NULL, '2026-06-14 01:11:04.586901+00', '2026-06-14 01:11:04.586901+00', NULL, NULL),
  ('e8985ad9-07fb-4dc7-8b15-6fe255185bbb', 'Caroline Pratt Trust', 'advised', 'cpratt.trust@example.com', NULL, '1500000', '$1.5M', 'Active', NULL, '7e85a5a3-4920-47eb-80a6-e41d2cd15e4a', 'aa80cedb-f754-400a-bc0e-9928caccdc73', NULL, NULL, '2026-06-07 01:11:04.586901+00', '2026-06-07 01:11:04.586901+00', NULL, NULL),
  ('b4bb5c64-5dd5-4f46-95e0-8afc9e62f919', 'Alessandro Conti', 'advised', 'a.conti@example.com', NULL, '1800000', '$1.8M', 'Active', NULL, '7987ad50-89eb-448d-9f75-49765b259160', '47da3507-eac7-4b69-bc8d-b64edeb58826', NULL, NULL, '2026-06-12 01:11:04.586901+00', '2026-06-12 01:11:04.586901+00', NULL, NULL),
  ('3cacc802-1ef9-4dec-bf17-09ec33a6cce3', 'Devon & Mia Lassiter', 'advised', 'lassiter.dm@example.com', NULL, '1200000', '$1.2M', 'Active', NULL, '8c5efd5f-4297-42ba-aaca-7451fd819d9b', '47da3507-eac7-4b69-bc8d-b64edeb58826', NULL, NULL, '2026-05-30 01:11:04.586901+00', '2026-05-30 01:11:04.586901+00', NULL, NULL),
  ('371affe0-0dca-4e7e-871d-4d73e8b882f5', 'The Okafor Family Office', 'advised', 'okafor.fo@example.com', NULL, '1200000', '$1.2M', 'Active', NULL, '326d03ca-8499-4ee4-aa92-d1ef6b5b4f12', 'a2513e2e-e4b2-48a8-b2fc-39ac65191118', NULL, NULL, '2026-06-15 01:11:04.586901+00', '2026-06-15 01:11:04.586901+00', NULL, NULL),
  ('ab80c3b2-0d54-471c-bf73-08cfed3d6b30', 'Howard & Diane Selnick', 'advised', 'selnick.hd@example.com', NULL, '900000', '$900K', 'Active', NULL, '4b8f2972-6c91-4b55-a855-de7179246e01', 'a2513e2e-e4b2-48a8-b2fc-39ac65191118', NULL, NULL, '2026-06-05 01:11:04.586901+00', '2026-06-05 01:11:04.586901+00', NULL, NULL),
  ('2ba21fb8-d542-48cc-8dc9-ec60e8885357', 'Priya Anand', 'advised', 'p.anand@example.com', NULL, '700000', '$700K', 'Active', NULL, '9088fb48-fe16-4821-b90f-3f588435cce3', 'a2513e2e-e4b2-48a8-b2fc-39ac65191118', NULL, NULL, '2026-05-25 01:11:04.586901+00', '2026-05-25 01:11:04.586901+00', NULL, NULL),
  ('d447cbff-6730-49f9-a0a2-72c21861704b', 'Reid & Marguerite Calloway', 'advised', 'calloway.rm@example.com', NULL, '1400000', '$1.4M', 'Active', NULL, 'e090961e-d6e6-4472-bad5-a54e6fa07167', 'f48de662-e9d7-478f-bf5d-cd54f65edd54', NULL, NULL, '2026-06-13 01:11:04.586901+00', '2026-06-13 01:11:04.586901+00', NULL, NULL),
  ('8c5d5534-8d82-4c45-9b46-2a38a9a79801', 'Bennett Holdings LLC', 'advised', 'bennett.holdings@example.com', NULL, '1000000', '$1.0M', 'Active', NULL, '169a8061-940a-47a1-b71a-63892dea25b0', 'f48de662-e9d7-478f-bf5d-cd54f65edd54', NULL, NULL, '2026-06-02 01:11:04.586901+00', '2026-06-02 01:11:04.586901+00', NULL, NULL),
  ('d4c7b2b2-3080-477d-a653-b47963622ee1', 'Stephen & Lara Westbrook', 'advised', 'westbrook.sl@example.com', NULL, '1100000', '$1.1M', 'Active', NULL, 'fd16e5ca-47eb-441b-b44b-9f606ab2c20a', '44a90d0e-991f-457c-be7b-2e22bdc9f7fc', NULL, NULL, '2026-06-10 01:11:04.586901+00', '2026-06-10 01:11:04.586901+00', NULL, NULL),
  ('3a6fe46c-b902-4067-a535-2435822e0096', 'Tomas Reinhart', 'advised', 't.reinhart@example.com', NULL, '900000', '$900K', 'Active', NULL, 'cae1dc2e-237f-4a47-8201-2f180888ee09', '44a90d0e-991f-457c-be7b-2e22bdc9f7fc', NULL, NULL, '2026-05-28 01:11:04.586901+00', '2026-05-28 01:11:04.586901+00', NULL, NULL),
  ('df80b9e7-ee97-43d2-b03b-0e50d85296b7', 'Camila & Andres Vega', 'advised', 'vega.ca@example.com', NULL, '1000000', '$1.0M', 'Active', NULL, 'ad2dfe2c-14a8-4540-ac23-aefe49b67273', '3304767a-5fe8-4fde-b3d5-c9db62d19e4c', NULL, NULL, '2026-06-11 01:11:04.586901+00', '2026-06-11 01:11:04.586901+00', NULL, NULL),
  ('13aebc11-ae2e-4fd4-ad5b-2f9f354b6d8d', 'Joanna Halpern', 'advised', 'j.halpern@example.com', NULL, '800000', '$800K', 'Active', NULL, 'f0100d05-27ac-4bf5-93e1-f4ad76cbd45b', '3304767a-5fe8-4fde-b3d5-c9db62d19e4c', NULL, NULL, '2026-05-31 01:11:04.586901+00', '2026-05-31 01:11:04.586901+00', NULL, NULL),
  ('7c050bee-4c98-4f17-b61e-1926ece1db05', 'Marcus & Elena Doyle', 'advised', 'doyle.me@example.com', NULL, '850000', '$850K', 'Active', NULL, 'ecbf0d12-7835-4d6b-889d-2c2c13f9fb92', '89f1bf24-b5c6-4490-bb43-59524773a937', NULL, NULL, '2026-06-08 01:11:04.586901+00', '2026-06-08 01:11:04.586901+00', NULL, NULL),
  ('3c7213c7-485f-41ea-9a60-838fbd50c0ca', 'Sloane Whitaker', 'advised', 's.whitaker@example.com', NULL, '650000', '$650K', 'Active', NULL, 'baf79c5c-923a-403e-bdfa-097b8eaa57fe', '89f1bf24-b5c6-4490-bb43-59524773a937', NULL, NULL, '2026-05-22 01:11:04.586901+00', '2026-05-22 01:11:04.586901+00', NULL, NULL),
  ('b27cba52-03ea-4f22-ae3c-a5cc1ab782bf', 'David & Rebecca Stern', 'advised', 'stern.dr@example.com', NULL, '700000', '$700K', 'Active', NULL, 'e1d16c5b-11da-40f2-904f-b8a9d5293626', '5c71c69a-f673-4009-b8ad-72bf1e83b71c', NULL, NULL, '2026-06-09 01:11:04.586901+00', '2026-06-09 01:11:04.586901+00', NULL, NULL),
  ('164add06-167d-4b1e-9115-1b7bd52edd27', 'Imani Brooks', 'advised', 'i.brooks@example.com', NULL, '500000', '$500K', 'Active', NULL, '0320b97b-82c9-457a-b62c-a48626d111ec', '5c71c69a-f673-4009-b8ad-72bf1e83b71c', NULL, NULL, '2026-05-27 01:11:04.586901+00', '2026-05-27 01:11:04.586901+00', NULL, NULL),
  ('4e015565-c8a5-44e8-95ef-8d67dabd40ee', 'Garrett & Hayley Monroe', 'advised', 'monroe.gh@example.com', NULL, '600000', '$600K', 'Active', NULL, 'ca4e042d-40d5-4e1c-b016-9a2b3ef75e00', '49cbb86a-6aaf-4508-b36b-c0473a76fbb9', NULL, NULL, '2026-06-06 01:11:04.586901+00', '2026-06-06 01:11:04.586901+00', NULL, NULL),
  ('3976c27f-9558-4ac6-8782-85f51ca43bd2', 'Pierce Holdings', 'advised', 'pierce.holdings@example.com', NULL, '400000', '$400K', 'Active', NULL, '2be55231-a2bf-4f3c-b0fb-b94ed95ddbdc', '49cbb86a-6aaf-4508-b36b-c0473a76fbb9', NULL, NULL, '2026-05-24 01:11:04.586901+00', '2026-05-24 01:11:04.586901+00', NULL, NULL),
  ('4a2d02f4-6641-4a18-bb7f-fd05aec26e9b', 'Nathaniel & June Cho', 'advised', 'cho.nj@example.com', NULL, '500000', '$500K', 'Active', NULL, '28811c05-8164-43ae-83b9-4b91c3f70fe8', '32c43a0f-1f4a-450e-bcd6-1701c3212881', NULL, NULL, '2026-06-04 01:11:04.586901+00', '2026-06-04 01:11:04.586901+00', NULL, NULL),
  ('26d7ce08-e1f9-4cee-b99d-96fd9cb3fda2', 'Kira Vassiliou', 'advised', 'k.vassiliou@example.com', NULL, '300000', '$300K', 'Active', NULL, '804c29af-59e1-46bd-a750-b3a565829683', '32c43a0f-1f4a-450e-bcd6-1701c3212881', NULL, NULL, '2026-05-19 01:11:04.586901+00', '2026-05-19 01:11:04.586901+00', NULL, NULL)
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

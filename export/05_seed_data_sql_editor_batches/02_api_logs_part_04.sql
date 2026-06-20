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

-- Table: public.api_logs; rows 226-300 of 619
BEGIN;

INSERT INTO public.api_logs (id, user_id, action, firm_id, created_at) VALUES
  ('2634ddd9-6c8b-417b-a610-38a5a942a9e6', NULL, 'build-firm-card', '3a514a65-b6f9-4b4d-b395-e624c3a0ea02', '2026-04-12 12:30:30.033563+00'),
  ('d09942fe-6dd6-49dd-82a0-12ad6bc455ad', NULL, 'build-firm-card', '66c71a42-8337-4c12-99b1-90fdc7e7e5e1', '2026-04-12 12:30:46.510851+00'),
  ('6cf9d9e5-64c3-4954-a9b1-8054c8b7c3c8', NULL, 'build-firm-card', '9339b5dc-f97f-43ef-b822-881d3b20c91f', '2026-04-12 12:30:59.713864+00'),
  ('60450b6b-5a4c-4b90-98e9-eb22ef50e033', NULL, 'build-firm-card', '4a894ec8-ea3a-45d7-b309-7ac5471e81c9', '2026-04-12 12:31:24.325608+00'),
  ('effcd1bd-978d-481d-8dcb-5530f0dac8e6', NULL, 'build-firm-card', '61cb1a51-5e42-460d-b3ca-1d798a6c9801', '2026-04-12 12:31:35.54367+00'),
  ('03bccaac-7f4f-4055-8894-1580fc20ae0d', NULL, 'build-firm-card', 'df00638b-d6c5-462b-88a4-aaa2e6fa899a', '2026-04-12 12:31:59.978295+00'),
  ('da461760-6b4b-46d8-b065-dff7127fe2ff', NULL, 'build-firm-card', '5c42b76e-6d69-4b23-931c-aa1b3ccb0430', '2026-04-12 12:32:15.600362+00'),
  ('a401a806-568d-44fb-a16c-006582639735', NULL, 'build-firm-card', '289e0c1a-189c-47b2-ab5e-f827caf31d28', '2026-04-12 12:32:31.414517+00'),
  ('4c68cac0-5037-437f-9745-bfdf4c173591', NULL, 'build-firm-card', 'dae8dd20-f384-46b1-8231-c0d958151dc1', '2026-04-12 12:32:51.422936+00'),
  ('91ca7b38-d7ac-442b-8a7d-0bc42a6e817b', NULL, 'build-firm-card', 'c897082d-e0ca-45c5-a8ba-fcbb92593643', '2026-04-12 12:33:14.852305+00'),
  ('9316dd05-95df-4460-8576-d9eae79d42ca', NULL, 'build-firm-card', '7bd2b080-ec65-479a-8fc9-5ccad2856e4e', '2026-04-12 12:33:26.701104+00'),
  ('3d23bd8d-34e5-4dfb-ba50-46454558e3a4', NULL, 'build-firm-card', '575ecd0f-154f-40f3-b474-234e17b01ed8', '2026-04-12 12:33:46.831304+00'),
  ('34deb018-cecf-4ce3-a346-4ec4c3edcd9d', NULL, 'build-firm-card', 'e7b2ee39-1e88-4c04-8b47-f16f5469ba69', '2026-04-12 12:34:14.502676+00'),
  ('cae024af-72af-4bf8-a0a2-1780c6b337dd', NULL, 'build-firm-card', '6452d26e-48c9-4f0e-91e5-91d338b06d90', '2026-04-12 12:34:27.111312+00'),
  ('ebf70778-c17f-4db3-8b88-e17329bdd499', NULL, 'build-firm-card', 'd9604003-e757-430c-ba84-18b0e0d4de53', '2026-04-12 12:34:47.218996+00'),
  ('747f2fce-f7ef-4513-833a-9910b775fe7f', NULL, 'build-firm-card', '22195d75-6dcc-487e-b691-90cafb5d02b8', '2026-04-12 12:35:13.147109+00'),
  ('732889f4-5f3d-4747-8489-4ae6f0556894', NULL, 'build-firm-card', '160f0c6c-9d51-4086-8818-95502a0bdc18', '2026-04-12 12:35:32.117998+00'),
  ('3699d712-e836-44c2-a81f-99b0febd02b4', NULL, 'build-firm-card', '5fd85fca-a519-47f4-b335-83fde3b8008d', '2026-04-12 12:35:50.281357+00'),
  ('44ca6248-81d7-430a-843d-6805a2f4e3d0', NULL, 'build-firm-card', 'e8b461e5-2b16-4394-a536-3aa233a276e6', '2026-04-12 12:36:25.856102+00'),
  ('291f29f6-506c-44ce-aa6b-b6f9d95a7d92', NULL, 'build-firm-card', '0d2a340e-2b06-41fb-bcf5-eee65c5ecfa6', '2026-04-12 12:36:43.023767+00'),
  ('91b775bd-2ecc-47c4-9135-80ada26b4f1f', NULL, 'build-firm-card', '0d205f4f-665e-4d8e-b69f-ba52d1c54f75', '2026-04-12 12:37:02.756665+00'),
  ('d1d7e994-c3b1-481f-a4e7-c17a04da7b88', NULL, 'build-firm-card', '34edd02c-2df0-41fc-a9b4-8c5e0658f95e', '2026-04-12 12:37:14.598181+00'),
  ('3e437f6e-b0fa-476f-9165-de3fc3b942c7', NULL, 'build-firm-card', '3ecbf788-d4a3-4f7d-b634-e7ad79974d15', '2026-04-12 12:37:34.47805+00'),
  ('35db20cf-afae-4bb1-a929-9e5fac1137ba', NULL, 'build-firm-card', '66094745-42b7-4cc6-9817-5729edc709f5', '2026-04-12 12:38:19.778877+00'),
  ('ab81777d-217e-4a05-ba2c-1ee91d6651ae', NULL, 'build-firm-card', '30869810-f7cf-40f4-8c00-03acb2682a43', '2026-04-12 12:38:36.623789+00'),
  ('c34a56d7-6b86-4985-b168-e352dbdb3c3b', NULL, 'build-firm-card', 'c461359c-21fb-48fa-883d-9697300903ae', '2026-04-12 12:38:54.826168+00'),
  ('e5e7408d-5998-4e3f-bd81-d4c530f15329', NULL, 'build-firm-card', 'ce293fe8-5ee2-4ecc-a8e8-f305e2a3c473', '2026-04-12 12:39:12.053708+00'),
  ('f3e63eb5-a8f2-4c41-8d9a-468eea741f50', NULL, 'build-firm-card', 'fcf1879c-5c62-4929-9276-f16b3d4a2bf5', '2026-04-12 12:39:36.9259+00'),
  ('4f9de4c4-fbfc-45b2-8746-0b431ce3cdcd', NULL, 'build-firm-card', '1e5e4da2-f036-45d6-afb2-d8db7ba5fa86', '2026-04-12 12:39:49.904025+00'),
  ('441a37a8-75f4-4919-86ef-e2f759fb1756', NULL, 'build-firm-card', '3510bdf6-2ec9-4c98-b885-227c97677c5b', '2026-04-12 12:40:01.231084+00'),
  ('65395bbf-a346-4426-9840-e0e27a4d73e1', NULL, 'build-firm-card', 'f54e43e1-99b8-407b-8788-1f55a7fbc333', '2026-04-12 12:40:10.934293+00'),
  ('d568ef0d-e0a7-4e8a-a8c4-bac3d2fd3ec9', NULL, 'build-firm-card', '9df34301-80ce-472c-9805-199d09e85922', '2026-04-12 12:40:21.264659+00'),
  ('e437b3fa-58cb-41bb-9e9a-8133c4323741', NULL, 'build-firm-card', 'ee6b775e-00d2-4cef-8939-7ad3251e54e4', '2026-04-12 12:40:44.972013+00'),
  ('eb30239b-2b08-4caf-961a-6b368c4a0130', NULL, 'build-firm-card', '548b08b6-dfeb-4ca4-8925-993cf1bf0a4e', '2026-04-12 12:41:07.493252+00'),
  ('09601bd2-8357-4377-b741-808b10807117', NULL, 'build-firm-card', '1971ad33-08a5-464e-b2df-66a45a7228e7', '2026-04-12 12:41:25.253998+00'),
  ('dea1a7a7-58af-4397-9d12-ad408b237785', NULL, 'build-firm-card', 'ed27cbae-b88d-4954-8fd5-9af6034bcd2a', '2026-04-12 12:41:45.953224+00'),
  ('d4677c6e-ded8-4b01-9dd9-3064d4324b3d', NULL, 'build-firm-card', 'a0b459e5-669c-4ed8-b317-112578525b1f', '2026-04-12 12:41:57.522124+00'),
  ('8cc0a392-db99-45fa-98ef-8cfb4b215bf6', NULL, 'build-firm-card', 'e19dce06-cc5e-478e-b41e-8c2f3d8c26e2', '2026-04-12 12:42:09.926076+00'),
  ('e603d334-69a7-4533-a12d-f942e8dd2f06', NULL, 'build-firm-card', '6cf3b976-018e-4504-b7a2-f38a19e6a430', '2026-04-12 12:42:42.74139+00'),
  ('82a24ffa-5380-4d8d-bab7-9fa405449126', NULL, 'build-firm-card', 'f96eb3a8-e516-4dda-8dae-22e4911570bd', '2026-04-12 12:42:56.990914+00'),
  ('7607c0b2-6e66-4676-ac5d-689bb9dd2c7b', NULL, 'build-firm-card', '99346a0e-0b7f-452e-99ee-783f3455da3e', '2026-04-12 12:43:12.403935+00'),
  ('61e6b21a-44da-4591-9942-9f7d88197d76', NULL, 'build-firm-card', '607f80fd-f5f8-45b6-b121-76981cdba885', '2026-04-12 12:43:26.00512+00'),
  ('573a46f2-803d-4911-b1e6-ae21e395db4a', NULL, 'build-firm-card', '7776db86-baf3-4397-8796-5fdd076b690c', '2026-04-12 12:43:38.133342+00'),
  ('3ca48251-e5cc-4c6f-befc-3b6b5ea87f8e', NULL, 'build-firm-card', '7f44372c-47ec-44ec-9025-6f59b5044f5f', '2026-04-12 12:43:57.32634+00'),
  ('a575ec15-88f9-4159-ae23-acb248c383a9', NULL, 'build-firm-card', '4ae576db-59f9-490f-bef2-449b9d08384c', '2026-04-12 12:44:12.331275+00'),
  ('4dc8ca12-0c9c-4f09-987e-da09fd1bb7bc', NULL, 'build-firm-card', 'ae8caf7d-121e-411d-9b47-79c60065ef58', '2026-04-12 12:44:24.034445+00'),
  ('954bc875-829f-455c-871a-09c56de6328f', NULL, 'build-firm-card', 'bae5452f-743b-4400-9c81-4d5000ebc86e', '2026-04-12 12:44:37.161503+00'),
  ('9225a05e-cf16-4b2a-aad9-35b296d43420', NULL, 'build-firm-card', 'add386c1-6577-4923-a814-317f0436ff79', '2026-04-12 12:45:00.207779+00'),
  ('34015cae-bc85-4b7b-aded-f1c5fabe1be7', NULL, 'build-firm-card', '498e4d75-e37d-4def-934d-6015a4c4f03a', '2026-04-13 00:19:32.672448+00'),
  ('59035c61-fa97-4b79-bfff-de42c9b39419', NULL, 'build-firm-card', '47da3507-eac7-4b69-bc8d-b64edeb58826', '2026-04-13 00:19:55.606153+00'),
  ('87fea4b2-d56d-4a9e-a506-c8295cb86203', NULL, 'build-firm-card', '080fa5e5-510c-40f3-91f7-fb40cc095a7b', '2026-04-13 00:20:22.348639+00'),
  ('3de476c0-29f0-4520-8c91-c4b341e895fe', NULL, 'build-firm-card', 'efd59395-9bc3-4cf9-8f25-075d6de2c270', '2026-04-13 00:20:38.439241+00'),
  ('08f2a106-0e43-4094-91cd-c2177caf5040', NULL, 'build-firm-card', 'a5d6362b-d07e-423f-9753-178ca036cf46', '2026-04-13 00:21:00.161706+00'),
  ('36a40b21-6717-483c-aac8-c9b2fd5ca812', NULL, 'build-firm-card', '8413e929-c8f7-4323-af3b-c2d2eccfbffd', '2026-04-13 00:21:30.308692+00'),
  ('4e5479dd-f9e2-41d0-b255-075d9a8f4521', NULL, 'build-firm-card', 'a5f0d1f0-796d-4f1b-b92a-b6fe81bba91d', '2026-04-13 00:21:57.836536+00'),
  ('e70a3187-2b65-442d-970d-81f26c9b317d', NULL, 'build-firm-card', '4c5dbbe9-f17d-4657-8b2c-bd8a39e3a216', '2026-04-13 00:22:15.708553+00'),
  ('763f6230-e86c-48ea-9ae0-66e7d66b5cfe', NULL, 'build-firm-card', '96e4ace5-7638-4173-8285-afd4f9d77c3b', '2026-04-13 00:22:57.661608+00'),
  ('a5e71e92-b80a-4871-b9cf-b8c68f73dcc5', NULL, 'build-firm-card', '45087f59-6904-41d2-b86f-ff2326859782', '2026-04-13 00:23:48.361096+00'),
  ('78a2613e-7e96-4163-8987-fa8c6ace0b7d', NULL, 'build-firm-card', '22b88887-20fc-44c8-90fb-34d5578b4795', '2026-04-13 00:24:21.707795+00'),
  ('adad9af8-dc65-4e4b-985e-eff5034b9264', NULL, 'build-firm-card', 'c5feee48-0729-4520-8fc0-b1ccf2fd319c', '2026-04-13 00:24:46.989364+00'),
  ('e4f62cad-1d62-41cc-9e97-fae423b15630', NULL, 'build-firm-card', '23908da5-21f4-4ac4-ac1b-9978eb3d5a2f', '2026-04-13 00:25:16.107164+00'),
  ('a8c185a0-219c-4814-8ccc-263530b7cf88', NULL, 'build-firm-card', 'c7553571-aab6-45ed-8687-490b508db3ab', '2026-04-13 00:26:24.32421+00'),
  ('15ba8048-1dd8-43d9-bc09-9d1ebbb91269', NULL, 'build-firm-card', 'ddf37dc2-f66a-40c5-b51e-0c2047d818bf', '2026-04-13 00:26:43.536456+00'),
  ('64b7caf0-589a-40fd-b781-37f52c221a0f', NULL, 'build-firm-card', '8e26a823-2d42-438b-9933-d34cb9e3cb8b', '2026-04-13 00:27:32.521679+00'),
  ('e9d478b9-7663-405f-9492-5f140ceb9a51', NULL, 'build-firm-card', '0668f55d-2b5b-4554-93a1-630448174071', '2026-04-13 00:28:11.732675+00'),
  ('b4952e6e-808b-4193-a94c-b06b6fb270d1', NULL, 'build-firm-card', '16be5d42-045d-4d3a-91e2-ab749e86c7b5', '2026-04-13 00:28:47.130095+00'),
  ('1d33f150-63a0-4b24-bf2c-b2fcdde67227', NULL, 'build-firm-card', 'f2cafca8-edf6-4234-a03b-a8b9b274393d', '2026-04-13 00:29:15.363546+00'),
  ('4e2513de-d636-45f6-85a3-5794643e4e92', NULL, 'build-firm-card', '46842489-ab74-4063-bc1e-eddbeee03b01', '2026-04-13 00:29:37.554046+00'),
  ('14a3c3fc-1744-4ef9-8302-483fdb3abaf8', NULL, 'build-firm-card', 'a2a8d3f8-9906-426e-93b1-34d92b420a3d', '2026-04-13 00:30:06.027386+00'),
  ('3d02814c-101d-4cd2-8d6b-66e32aafe12d', NULL, 'build-firm-card', '4a6617d0-9923-4721-a1d7-3e04b7994612', '2026-04-13 00:30:36.733414+00'),
  ('9b7d208a-c026-4139-9535-641e9bf2d260', NULL, 'build-firm-card', '2d8f0c3d-af63-401e-93d8-bf2a12c1a46f', '2026-04-13 00:31:05.448369+00'),
  ('ccbdb044-05b8-4be0-b08e-0ab532bc3736', NULL, 'build-firm-card', '94544031-f39e-4a4d-9801-e4265db83110', '2026-04-13 00:31:28.085064+00'),
  ('29261f59-2433-431a-bdc4-8eeceb22af76', NULL, 'build-firm-card', 'fbce08aa-e0d4-4b6d-8a85-964805e4e8eb', '2026-04-13 00:31:51.570335+00'),
  ('f22440bb-1f86-451a-8f2b-3007182cb51f', NULL, 'build-firm-card', 'c1645e0a-89ec-4ed9-bc33-0d28ea3bda3c', '2026-04-13 00:32:23.459915+00'),
  ('68bda134-5ccd-4258-b714-43ffd794771a', NULL, 'build-firm-card', '1f59ba69-3a98-40f8-8974-b46475be7043', '2026-04-13 00:32:53.069484+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

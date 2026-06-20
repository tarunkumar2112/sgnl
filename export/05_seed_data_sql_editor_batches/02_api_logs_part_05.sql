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

-- Table: public.api_logs; rows 301-375 of 619
BEGIN;

INSERT INTO public.api_logs (id, user_id, action, firm_id, created_at) VALUES
  ('06e72194-2142-4a3c-b80b-6593731e79b5', NULL, 'build-firm-card', '7afdb945-170b-4899-bce9-43d32e6d5e87', '2026-04-13 00:33:34.585063+00'),
  ('c2d961e4-fef2-4292-8c54-a80096c79385', NULL, 'build-firm-card', 'a6c491c5-9500-4277-8118-267250c3730f', '2026-04-13 00:34:00.310845+00'),
  ('108b112f-58b9-47f7-9255-b1adf2ea61fe', NULL, 'build-firm-card', '2a31ce2f-71ba-40c9-9263-306320798494', '2026-04-13 00:34:36.263179+00'),
  ('7ceee0b9-2d96-4c78-afb9-004a108fea95', NULL, 'build-firm-card', '16fd2a56-7c65-4d57-8e10-67b93f460d1d', '2026-04-13 00:35:04.934244+00'),
  ('a22ad38c-a4e1-4a3c-bc65-aaa4f1ec039d', NULL, 'build-firm-card', '7a4039bc-cf5e-4f2c-9757-4d810d63bcb8', '2026-04-13 00:35:27.59221+00'),
  ('1cc87a0c-d540-4375-b5ef-d1c47c73f973', NULL, 'build-firm-card', 'ad820713-9ee1-41b9-ade9-ec7cea9fa1e2', '2026-04-13 00:35:50.930007+00'),
  ('3d6bab86-3933-4e1b-9367-da65aa2d0748', NULL, 'build-firm-card', '0ec18935-69ab-4ca2-9b74-dc4b100ef48d', '2026-04-13 00:36:21.564517+00'),
  ('059ba020-9185-4d7d-b0ab-edc8c47ed337', NULL, 'build-firm-card', '48789f3e-3c61-4b61-b3b0-0ccd2287fb2b', '2026-04-13 00:36:56.367295+00'),
  ('1637199c-7cf7-4be2-889b-b42822b0f6ec', NULL, 'build-firm-card', 'e787ce85-7f00-453e-9a72-3e4ac845b712', '2026-04-13 00:37:30.535494+00'),
  ('aa0eb8da-e56d-4f8d-8579-951cd65299fa', NULL, 'build-firm-card', '5d2d1b66-304b-4572-90eb-46bb1fd643a0', '2026-04-13 00:38:06.426115+00'),
  ('b7fa0e7e-adf9-4067-bfc1-45b83fd4555f', NULL, 'build-firm-card', 'e3fd62a8-ba08-491d-8c72-7a9ad01cf5f9', '2026-04-13 00:38:48.690024+00'),
  ('54913b97-24ea-47c6-801c-b7dff3527160', NULL, 'build-firm-card', 'adb240b0-3387-4051-8fb9-52ebf937831c', '2026-04-13 00:39:14.962861+00'),
  ('265ddd9e-ed0f-425f-8aaa-8483b0175ab9', NULL, 'build-firm-card', '10efe309-6e88-4067-8e83-22cca650f6f7', '2026-04-13 00:39:35.990433+00'),
  ('577cad0b-b835-4c38-830f-1c3467213f1e', NULL, 'build-firm-card', '18ceec52-3a1d-4d73-a544-d838fe6db0f6', '2026-04-13 00:40:07.532743+00'),
  ('14392644-2929-4502-ac5e-f7c7de74444e', NULL, 'build-firm-card', '3d64d6bd-cfaf-47a2-9780-355268e7ba5e', '2026-04-13 00:40:26.413347+00'),
  ('fa508d72-e133-4236-ac55-a26d05d4be25', NULL, 'build-firm-card', '76d95c09-cf61-4248-8334-9dfda5eb4f15', '2026-04-13 00:40:44.421836+00'),
  ('322ac146-cb64-4f0d-a796-98ae87c85ca0', NULL, 'build-firm-card', '610ef1af-9541-44b3-bf82-839c1ee2d4a2', '2026-04-13 00:41:04.488409+00'),
  ('13dfccb3-6ca2-41ce-9e60-f36febbdb3bd', NULL, 'build-firm-card', '3b7075ee-ee08-4009-a6eb-b91d9e2e2c7e', '2026-04-13 00:41:29.301393+00'),
  ('4c0b575f-bb1b-4a32-937a-c7d6ed7ff839', NULL, 'build-firm-card', '8c131692-3289-41dd-ad6d-ee80908fad73', '2026-04-13 00:41:56.997763+00'),
  ('8ac8dd0b-2b6d-49a8-a238-5162e6ae02c4', NULL, 'build-firm-card', '2cdddb16-7786-4148-b17d-a250591acb61', '2026-04-13 00:42:21.176007+00'),
  ('949dc2fc-cea9-4898-b465-dfd35a56b608', NULL, 'build-firm-card', 'f71e3c15-9d28-44d3-ab3c-50816486b9a8', '2026-04-13 00:42:57.743242+00'),
  ('e2f1b031-f6e2-42ac-8302-f78409fd442c', NULL, 'build-firm-card', 'f688372a-1bf2-4eef-b4d1-eefd2189f3dd', '2026-04-13 00:43:26.765422+00'),
  ('2ab6ad86-5bdf-41de-b513-2ab8e5f32ea2', NULL, 'build-firm-card', 'c25c141e-c872-4547-b8e4-6597007e5d89', '2026-04-13 09:18:21.309873+00'),
  ('c7308a43-f624-4e57-9fab-7178b1c6b257', NULL, 'build-firm-card', 'f5aa8968-19d9-4148-bcc7-87172b07f48a', '2026-04-13 09:18:59.885605+00'),
  ('1e8dbb21-9bd4-4f3b-b99d-0d758b6a7811', NULL, 'build-firm-card', 'dc2a850a-a9f5-4010-96b2-0a3ba65a47e5', '2026-04-13 09:19:33.189555+00'),
  ('5d55fdce-55c6-4307-bce7-d3968685978c', NULL, 'build-firm-card', '6acea1c4-43cf-44c1-a714-75ae5f3f74b6', '2026-04-13 09:19:59.923535+00'),
  ('33a8f746-2eeb-402b-bf8c-865fac32e10a', NULL, 'build-firm-card', '537b536f-ffa5-4f0f-9e71-4981595cddf7', '2026-04-13 09:20:36.47811+00'),
  ('b9000b7d-ef00-4be9-89c1-7ff0c939abef', NULL, 'build-firm-card', '00e52c0b-812c-43e1-a57a-a9f845a2eece', '2026-04-13 09:21:12.088355+00'),
  ('8a94560c-eb78-4f3b-b255-f558941334de', NULL, 'build-firm-card', '253b2613-4d31-4b53-a6b8-40a4ba40f571', '2026-04-13 09:21:43.008484+00'),
  ('c9334f60-3344-45fe-b390-9e036029e71d', NULL, 'build-firm-card', 'b9fb0433-a122-41ff-b334-ef9b601db8ec', '2026-04-13 09:22:25.19109+00'),
  ('874bacf4-3fdf-48e7-86d5-2e0e1d854ca4', NULL, 'build-firm-card', '405f41ed-71ff-4935-b8ad-0673d49e9951', '2026-04-13 09:22:54.327385+00'),
  ('4feaeb74-55ec-4766-9bdd-72674de9b295', NULL, 'build-firm-card', '794222c0-0eba-480a-87a7-91385fef903a', '2026-04-13 09:23:30.994634+00'),
  ('db27234a-6e92-4c60-8b90-1c9e535084ab', NULL, 'build-firm-card', 'f7debbdb-59d8-458f-a2ce-a3ccf3e0697c', '2026-04-13 09:24:06.017213+00'),
  ('8858ce0c-26b9-434e-a9d8-eac366a56c36', NULL, 'build-firm-card', '84fc3dc8-5604-49d8-86b3-c8898af2ccbe', '2026-04-13 09:24:39.283388+00'),
  ('001b4098-2d44-4e8e-9ebd-c2dbdfeb4113', NULL, 'build-firm-card', '0f9b9def-fc4b-44a4-ab0f-27a424b56100', '2026-04-13 09:25:07.902446+00'),
  ('88824b8b-8820-4787-8b28-02c5b87c6617', NULL, 'build-firm-card', 'fc67f457-9054-414f-b34c-85d2b93b3824', '2026-04-13 09:25:48.320859+00'),
  ('7b34ab40-d53b-442f-a69f-b42d4a0bebb9', NULL, 'build-firm-card', 'bcccbaae-c563-4b8f-96c4-bb123a3adf9f', '2026-04-13 09:26:17.672742+00'),
  ('9209a2e7-aba4-41aa-8def-0bf82fad17d1', NULL, 'build-firm-card', '1f915ca5-90fe-440e-87a4-b9459e28317a', '2026-04-13 09:27:01.626895+00'),
  ('9af0037f-72b1-4de1-8686-1acd7f5e7cd1', NULL, 'build-firm-card', '89b971a7-6fcc-4626-8fba-4deaa5546678', '2026-04-13 09:27:23.72062+00'),
  ('33b72049-4a7f-44c6-9934-5384590be3cb', NULL, 'build-firm-card', '8bf28bf6-30c5-4c23-9473-760b93af7b0a', '2026-04-13 09:27:53.901874+00'),
  ('de8d2407-ff50-4a81-ba32-5d1d4543539a', NULL, 'build-firm-card', '1669655d-366f-4926-ab91-690ac3440afc', '2026-04-13 09:28:30.036421+00'),
  ('0f068943-9f65-44fe-80db-f458f05f525d', NULL, 'build-firm-card', 'eeaa875e-a83f-4c40-95f7-c1bd87151107', '2026-04-13 09:28:55.062095+00'),
  ('da3efc85-0a20-42df-8aa4-04899a927b44', NULL, 'build-firm-card', '29d19133-9dab-43a9-83ff-dbb43df703c2', '2026-04-13 09:29:35.448003+00'),
  ('f628f5d0-566f-443b-9f9d-097b4674f3f6', NULL, 'build-firm-card', '5bee23be-a7db-4cf0-9186-fe296278f7c2', '2026-04-13 09:30:06.516827+00'),
  ('c856cacb-2bd5-454b-ae88-2a56735b386b', NULL, 'build-firm-card', '4fb7289b-407a-4a14-9759-e719e75abd42', '2026-04-13 09:30:25.113208+00'),
  ('60a356c9-de2d-465c-95bb-23f7b4289b2a', NULL, 'build-firm-card', 'e36104d0-ab37-4719-be96-805b9ab1321f', '2026-04-13 09:31:03.297213+00'),
  ('546e8826-1747-403b-8cf3-bbb5c9472f6a', NULL, 'build-firm-card', '6462d6bf-4365-4fee-b5d6-fb70158442ee', '2026-04-13 09:31:25.896687+00'),
  ('ce509897-2c8f-4e2c-a840-cd5e458a47d0', NULL, 'build-firm-card', 'c2ef0700-df40-4aa1-90b2-8ec95797860a', '2026-04-13 09:31:48.05623+00'),
  ('1e1644e6-e669-4f26-bba4-5d9596dfda31', NULL, 'build-firm-card', '7ee7a1d1-f7ce-465f-9b6f-dd8c56b9c6c8', '2026-04-13 09:32:15.020542+00'),
  ('9f84ee44-3eef-4f55-9dfd-15521ad25c6e', NULL, 'build-firm-card', '5b7caac0-2b3d-41c6-807f-0eee8b1f1f58', '2026-04-13 09:32:44.746948+00'),
  ('fc17186b-7a8a-45fb-b330-6aab3239f1b5', NULL, 'build-firm-card', '0a41b018-b853-479d-aed9-8bc642d6229c', '2026-04-13 09:33:18.49048+00'),
  ('6fd97461-ee89-427e-a09f-fbc8871b2d8c', NULL, 'build-firm-card', 'f9b53aa2-fb79-46fa-ae50-7a1af23ca2c7', '2026-04-13 09:33:40.811132+00'),
  ('d7acd38b-93bd-4fc8-a5cd-1fd9ba0e106e', NULL, 'build-firm-card', 'bc36bd4a-e609-4671-ae61-fc79c6951f13', '2026-04-13 09:33:59.787133+00'),
  ('24dc4e51-42df-4624-a31b-845293a0f9f1', NULL, 'build-firm-card', '6a2f181a-0b13-4382-a0ef-1c2c3b64834f', '2026-04-13 09:34:25.175791+00'),
  ('e965fc83-b040-4713-9509-46045283fb1d', NULL, 'build-firm-card', '7e3422f6-f17c-4e99-aa3b-fded426b7470', '2026-04-13 09:34:43.752563+00'),
  ('f975f0ca-651f-44c9-a4e9-f941c1dcf4a9', NULL, 'build-firm-card', 'ecb51309-0978-4f44-8e67-fea5c9d9f59d', '2026-04-13 09:35:01.22969+00'),
  ('d3ab53ec-004b-40b5-8097-3d3932420d5a', NULL, 'build-firm-card', '646f4d9d-73cf-4dab-833d-a0c75c1f4775', '2026-04-13 09:35:22.057587+00'),
  ('d0df3c5e-4944-4e7b-ab1c-d534d2a98ced', NULL, 'build-firm-card', 'ed8a54b4-20f9-4f6c-8a70-8333eed1229b', '2026-04-13 09:35:59.315217+00'),
  ('944dd40e-c497-4c0b-8395-437a44bdb00f', NULL, 'build-firm-card', '7e79cbf1-10dc-4cbd-93f2-13ce9470c1de', '2026-04-13 09:36:26.071765+00'),
  ('13fe1c59-0c8a-41ef-bef4-f9983d368572', NULL, 'build-firm-card', '2131fad0-f45e-4e7e-9452-9bc5a2fbfcd8', '2026-04-13 09:36:45.590538+00'),
  ('ca819a72-5a97-426b-880e-1b30d89d0cc4', NULL, 'build-firm-card', '726806b5-e80d-4928-ba31-2180edad0b31', '2026-04-13 09:37:08.870564+00'),
  ('301940ca-8e36-4001-be6a-6b1740407f0a', NULL, 'build-firm-card', '0e75760d-d407-4b96-aaf2-9d9ec9c15912', '2026-04-13 09:37:34.814366+00'),
  ('a8ea9059-d890-4620-a812-b7b2800cf284', NULL, 'build-firm-card', '285c7780-a0e1-46ea-b86c-df3d7b3dedaf', '2026-04-13 09:40:38.75052+00'),
  ('aa193ea1-66e8-4e91-8e83-8a8b64ae3c1e', NULL, 'build-firm-card', '7b0a90f1-58ec-4f37-ba2a-10d357fec661', '2026-04-13 09:41:13.676004+00'),
  ('075d3a3b-5046-400a-ac7b-2ef8039faff9', NULL, 'build-firm-card', '1d78430d-ee4a-47f0-a22f-72fe8df96476', '2026-04-13 09:41:31.890831+00'),
  ('571d8c64-8252-4da2-8d64-430a775d6a49', NULL, 'build-firm-card', 'a108d42f-fceb-4a82-9bec-f126dd030078', '2026-04-13 09:41:53.74142+00'),
  ('8385d7a2-96b3-4a13-a5db-8edfa0354c99', NULL, 'build-firm-card', '80bb9998-c24f-4324-bb5e-cd9e82a4e019', '2026-04-13 09:42:08.233364+00'),
  ('06d89ccd-0330-40c1-8daf-749befbd704e', NULL, 'build-firm-card', '3757e0b7-ef76-4e28-bcbd-a89d3b1f8863', '2026-04-13 09:45:09.3394+00'),
  ('d76cdc1f-949b-4341-97b1-78cc575c90eb', NULL, 'build-firm-card', '99b32b5a-c34a-466d-a2a2-f1faee6968b6', '2026-04-13 09:45:38.394771+00'),
  ('87179dd4-4b3b-4f75-9599-bc58ead23cb5', NULL, 'build-firm-card', 'c7496ddf-5b8b-4feb-9246-971bdb96c7d5', '2026-04-13 14:25:21.86775+00'),
  ('c75b79f8-9a56-4bff-99e9-b642cec1cd9b', NULL, 'build-firm-card', '5b2c6f66-0869-4648-9f02-2c5c9172fd44', '2026-04-13 14:25:36.476572+00'),
  ('21bca7ee-6e45-44d1-b845-3b3564fabb6c', NULL, 'build-firm-card', 'babdfce0-62cd-4e76-bd6f-044c5bddf153', '2026-04-13 14:25:53.837634+00'),
  ('32c150eb-0ef6-4660-9723-4cdee2e30dba', NULL, 'build-firm-card', '303ff3e8-8299-4b1b-aa51-1d4063405191', '2026-04-13 14:26:19.527892+00'),
  ('9998bb73-d98d-4df2-b9d9-15a52a3cb1e6', NULL, 'build-firm-card', 'a0f68d69-3738-453f-a2ca-eecbf697778e', '2026-04-13 14:26:43.033628+00'),
  ('04668f8c-2e56-4a4f-8eee-57f0094e6a9c', NULL, 'build-firm-card', 'd4a85253-e040-475a-8441-ca31bb202162', '2026-04-13 14:27:04.359888+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

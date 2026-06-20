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

-- Table: public.api_logs; rows 76-150 of 619
BEGIN;

INSERT INTO public.api_logs (id, user_id, action, firm_id, created_at) VALUES
  ('c89fa3aa-0e00-429a-9eca-d4099f787efb', NULL, 'build-firm-card', 'de4cf55d-8645-4c19-aef2-d44f4cd9b77b', '2026-04-11 23:00:20.680044+00'),
  ('cae38ad5-027c-4c9f-b44e-26eecc38c716', NULL, 'build-firm-card', '97acc88c-83b2-47e2-8d5c-ffce9644320d', '2026-04-11 23:00:25.267181+00'),
  ('5cdc1e2c-d1d3-4fa3-801a-91ea40c5b52e', NULL, 'build-firm-card', '0e7210ec-1ad4-40bc-98bd-3aa17ba012e5', '2026-04-11 23:00:31.054208+00'),
  ('0decb11e-eeec-4b4f-9729-9e5f1656aa36', NULL, 'build-firm-card', 'bf21b578-0347-4f0e-b8d0-5c1c9b570070', '2026-04-11 23:00:37.982812+00'),
  ('5d7c76d4-502c-4727-b771-d473844852d2', NULL, 'build-firm-card', '217c36e8-0b8f-49d3-9d4d-50b76f2743fc', '2026-04-11 23:00:44.955211+00'),
  ('4e4f4e17-84bc-491e-9f27-e1a87007a440', NULL, 'build-firm-card', '9a802ee3-b7e9-453f-aa22-1eaa0ec47621', '2026-04-11 23:00:51.399077+00'),
  ('a3c9870e-b14a-4139-8c10-d9a672052ef1', NULL, 'build-firm-card', '32c43a0f-1f4a-450e-bcd6-1701c3212881', '2026-04-11 23:00:54.681926+00'),
  ('6979c678-d1cf-41e8-b5e3-3cd2cc303cc3', NULL, 'build-firm-card', '89faa8de-b465-440c-ac11-2e455ab82553', '2026-04-11 23:00:58.444413+00'),
  ('2008412a-59c3-4191-87fc-961fba161d54', NULL, 'build-firm-card', '5c202466-e10f-4d2d-9549-c26044358298', '2026-04-11 23:01:02.247364+00'),
  ('96d7177e-3ca7-459e-a468-1fb1ab3bc75d', NULL, 'build-firm-card', '51bf4858-d5f0-4443-977c-86832ae25651', '2026-04-11 23:01:05.999629+00'),
  ('5647cd70-f14c-4327-a8e9-512357e8f28b', NULL, 'build-firm-card', '6872bdf7-b781-498b-b647-fc590243ceb6', '2026-04-11 23:01:09.857948+00'),
  ('c71411ad-406d-4399-834a-59275d5f7c2f', NULL, 'build-firm-card', '7c095290-fc6a-4954-93de-1ead56f0e829', '2026-04-11 23:01:14.005479+00'),
  ('8d956a65-cab7-46ea-b0ca-8533b8fe6c6e', NULL, 'build-firm-card', '3599ea97-72b6-430d-a0d1-1ac0a74400ea', '2026-04-11 23:01:17.24104+00'),
  ('0bb022ca-c14a-4974-8af9-ff222f126f85', NULL, 'build-firm-card', '09cd87fd-08df-420e-8e70-51846ccd2cc6', '2026-04-11 23:01:21.326196+00'),
  ('b8c64374-7123-4ed4-a558-7102768ced4d', NULL, 'build-firm-card', '49cbb86a-6aaf-4508-b36b-c0473a76fbb9', '2026-04-11 23:01:25.062668+00'),
  ('a83b99bc-699b-4e76-875a-143f8fb43337', NULL, 'build-firm-card', 'c1a7b2e0-222e-4a6b-b06c-3deeca37ba4f', '2026-04-11 23:01:28.905382+00'),
  ('f2f140d3-598b-4c24-a04e-e21f018bdd2c', NULL, 'build-firm-card', 'dc143d23-5367-492f-8f3a-eb93cca8d0af', '2026-04-11 23:01:32.252206+00'),
  ('ac260f0b-2daf-4da1-af38-66e6435df7c6', NULL, 'build-firm-card', '3e2abf4a-b054-4c69-934a-b45a2c618ce7', '2026-04-11 23:01:35.917648+00'),
  ('6e127713-4dc7-4b89-9c54-83e1ab1468f0', NULL, 'build-firm-card', '005f644a-f692-4332-9a10-1b203a9b19ac', '2026-04-11 23:01:39.655994+00'),
  ('5ceafdd7-3f6f-45b0-a238-2dedd421b69f', NULL, 'build-firm-card', 'cb313d30-a7ba-4487-9835-9036f85ed7d2', '2026-04-11 23:01:43.073782+00'),
  ('d6cf9bb5-55e0-4828-9f42-5b316b9ab0b1', NULL, 'build-firm-card', 'a3802155-8dc8-43fb-a012-aaae248ee5fe', '2026-04-11 23:01:46.260381+00'),
  ('1e0d274c-a255-4934-b728-447405552dfe', NULL, 'build-firm-card', '9eea5150-3dc1-42b9-bfdf-b73f7ce07abd', '2026-04-11 23:01:50.139718+00'),
  ('54832f9b-9a7e-4b47-968c-5df645223f4e', NULL, 'build-firm-card', '4433af9e-b61a-4ce5-8d83-5e7ec7d7e4f4', '2026-04-11 23:01:53.728956+00'),
  ('915c1dab-33b9-4b26-be1c-9c2777480091', NULL, 'build-firm-card', 'b3c2e3a9-5a0f-49e7-8a30-374a1aa626f1', '2026-04-11 23:01:57.24538+00'),
  ('95a5bdff-499d-4953-a277-6a4801376257', NULL, 'build-firm-card', '42840ea3-f891-472b-99ae-a8f12dd055f8', '2026-04-11 23:02:00.638121+00'),
  ('7898c5f9-242b-4f52-bb07-8b1805491de5', NULL, 'build-firm-card', 'edd2acc7-a973-444e-9fa2-748a27bf7fa9', '2026-04-11 23:18:54.466913+00'),
  ('352db08e-5a1e-4c9b-a742-02368831c950', NULL, 'build-firm-card', 'd80e4301-29c9-400a-a476-4f6adc86d60c', '2026-04-11 23:19:12.385236+00'),
  ('1c5330f9-30e1-4221-a918-0644cd235a40', NULL, 'build-firm-card', '0ae16eb0-74db-419b-899a-d2c42bd5b685', '2026-04-11 23:19:20.649744+00'),
  ('733a88a3-d765-41fe-9a64-e4b344274f83', NULL, 'build-firm-card', '4abe9a3c-7a89-4909-8b48-c5e0764feb18', '2026-04-11 23:19:39.052782+00'),
  ('ee70ee04-41a4-479b-82ce-0140c6790c18', NULL, 'build-firm-card', '96767fb4-62b1-41f4-a5e6-4abdd3d28895', '2026-04-11 23:19:46.11155+00'),
  ('4634ebed-ba54-4cd7-8a76-0ac9972ebe63', NULL, 'build-firm-card', '07fc4d9b-138f-4115-a93c-77fe4febccfe', '2026-04-11 23:20:02.504132+00'),
  ('df381701-8986-4d12-919f-4a4dff10b8d4', NULL, 'build-firm-card', 'eda5cd5c-ffef-4f50-a055-45d65b0bfa19', '2026-04-11 23:53:49.139353+00'),
  ('3dae1d9c-a15a-4259-ba7d-f66f6de26394', NULL, 'build-firm-card', '8a3da7dd-66a8-46b0-a849-361b20c81ac2', '2026-04-11 23:54:20.502712+00'),
  ('2f0cd7a0-4b2a-4dd4-bd32-81bebd1dbe17', NULL, 'build-firm-card', 'f176e676-441d-4cba-9edb-64c529ebc322', '2026-04-11 23:54:35.819481+00'),
  ('63baeae4-1398-4f49-ae0d-d589d739bbc7', NULL, 'build-firm-card', '43a409d7-0003-4e7d-94fc-6e4cd80a0926', '2026-04-11 23:55:16.915829+00'),
  ('84520d2b-7f9c-4f3a-a32b-586f5fccbe9e', NULL, 'build-firm-card', '79a3e19c-fdf5-4c9c-9ee1-bd321f159646', '2026-04-11 23:55:40.604961+00'),
  ('7722acb1-0032-4a3c-9711-3d0957a40133', NULL, 'build-firm-card', '515d71e1-e534-4162-bac1-71eab02ba049', '2026-04-11 23:55:56.498578+00'),
  ('609a7b26-2f88-45f0-a20b-36438c35a7fe', NULL, 'build-firm-card', 'acb69e24-ccce-427b-9f55-c256098ae538', '2026-04-11 23:56:25.518039+00'),
  ('a710da20-c966-4330-9cc0-b23de3d3c3ca', NULL, 'build-firm-card', 'c502343d-b11c-48c6-bb71-7aa807f42d4f', '2026-04-11 23:56:36.319094+00'),
  ('3a311a8c-e963-4e03-a839-6ee4fedc31f1', NULL, 'build-firm-card', '3a0b42e4-9dd5-4265-9658-060db4f570a9', '2026-04-11 23:56:46.077009+00'),
  ('da193bb0-98b6-423e-9f4d-0d294b270466', NULL, 'build-firm-card', 'fb2ccb55-be63-4a2b-9827-691ac590927d', '2026-04-11 23:57:01.078857+00'),
  ('39da3eb6-276d-4f54-8263-ad0fbef608fe', NULL, 'build-firm-card', '89f1bf24-b5c6-4490-bb43-59524773a937', '2026-04-11 23:57:19.188233+00'),
  ('913300f6-bd59-46f8-8b3e-4bf0798d4a2f', NULL, 'build-firm-card', '33d95b31-8f01-4cd2-a3d9-5c526eaa06a3', '2026-04-11 23:57:40.959172+00'),
  ('a97a547c-1c01-4525-b062-aa6942a57df3', NULL, 'build-firm-card', '48ef8279-8965-4b41-90d5-f3246b1cdaaf', '2026-04-11 23:58:13.165749+00'),
  ('67c82398-a046-4c93-94fe-70232950accd', NULL, 'build-firm-card', 'ee1e8cbc-eedd-4223-94f2-5760ccab1d98', '2026-04-11 23:58:26.942583+00'),
  ('2661ea1e-9372-403f-8cf7-9d98c8d6e577', NULL, 'build-firm-card', 'a9e0a836-6ab0-4f73-93f3-6c1f00fad438', '2026-04-11 23:58:37.321641+00'),
  ('2170abd6-948e-40ca-a25a-61d7f0b546c8', NULL, 'build-firm-card', '70bea975-f436-43d7-978c-c4cdabf129d6', '2026-04-11 23:58:54.354442+00'),
  ('ce13c0f7-1d55-49a4-89f3-17137584561a', NULL, 'build-firm-card', '3bc4bd87-4c06-439c-9bf1-8c282510635a', '2026-04-11 23:59:06.394438+00'),
  ('4e960d0b-3d70-4a62-a6e3-22f7506f5085', NULL, 'build-firm-card', 'd5673078-5c52-42d5-be2e-b12e6764097d', '2026-04-11 23:59:22.597243+00'),
  ('920441f9-83a3-4e2e-a38b-4751e6b55525', NULL, 'build-firm-card', 'c35866fb-28bf-4b9c-a066-0280b37bee04', '2026-04-11 23:59:31.512875+00'),
  ('52794b0b-a050-45db-840a-384976aab5d1', NULL, 'build-firm-card', 'e9ace5d5-346f-414d-b201-6cc6654f2283', '2026-04-11 23:59:59.889025+00'),
  ('9c269154-8676-4a2b-98ad-3cb7e7b5f0d5', NULL, 'build-firm-card', '9ead2d8e-7f97-4100-965d-0d60353cf417', '2026-04-12 00:00:53.364266+00'),
  ('11592674-396c-41fb-a931-7cdf9dc57e0b', NULL, 'build-firm-card', '804823c3-5628-4b3d-8202-836c0c60d09e', '2026-04-12 00:02:36.196387+00'),
  ('c1b50082-1f05-4ef5-be5e-725dfc71fc51', NULL, 'build-firm-card', 'd0d1e711-5cd3-442d-a5b2-6dd22e0d143b', '2026-04-12 00:03:42.721998+00'),
  ('27de0bdc-6a90-4e74-b0fa-94f7251c6a7b', NULL, 'build-firm-card', 'c8ca3bd9-ab90-47f9-baae-aa16b3970097', '2026-04-12 00:04:33.492641+00'),
  ('c164a5f3-a926-4e1e-9e06-2c57acc308dc', NULL, 'build-firm-card', '9143f4d6-e74d-4412-a05d-8e37931650ec', '2026-04-12 00:04:43.488946+00'),
  ('8b04736c-a273-4707-b381-af58548c2811', NULL, 'build-firm-card', 'a6cfe08e-22f2-45af-b47f-1b2c2938d639', '2026-04-12 00:04:55.420374+00'),
  ('57f23b8e-da38-4649-9780-62eff46e21c1', NULL, 'build-firm-card', '83579edb-be65-4808-8d48-3a6959bde058', '2026-04-12 00:05:23.91076+00'),
  ('1afda2d6-a794-4a3e-80a5-37a34dc133ae', NULL, 'build-firm-card', 'f61f5c2c-59e6-4d4e-aca6-604e684641b8', '2026-04-12 00:05:49.20307+00'),
  ('156e5277-1109-481f-82cf-ed838bc5daa2', NULL, 'build-firm-card', '3a7d7647-77ec-4a0c-9794-a771d26299ec', '2026-04-12 00:06:13.733467+00'),
  ('65e6ef26-37ce-41e5-9d2d-ec1cc2582699', NULL, 'build-firm-card', 'a97312ba-8c9d-4ba2-a3e4-7c3243497a25', '2026-04-12 00:06:52.2739+00'),
  ('0be2489a-7459-4b92-bcc0-0ef5d58747bd', NULL, 'build-firm-card', '2cc950be-d801-485d-a562-0345c46bad64', '2026-04-12 00:07:04.491619+00'),
  ('8b9afee0-bae0-45b7-b3d5-840a4edbf0cc', NULL, 'build-firm-card', 'b651770d-607d-493d-a803-700d4e6a7080', '2026-04-12 00:07:23.105202+00'),
  ('c746dff8-827c-46ac-8ef7-cdfa0624bdaf', NULL, 'build-firm-card', '801f4775-e8b0-4f1b-92d7-b368eb1652f7', '2026-04-12 00:07:33.535593+00'),
  ('987003dd-a4f4-4018-a0b2-aa6d95f20303', NULL, 'build-firm-card', 'e6bdc5d4-3195-461f-9082-fff0441fdfa7', '2026-04-12 00:07:50.503021+00'),
  ('3f28ed5f-bf10-4df5-9d17-5167da10d018', NULL, 'build-firm-card', 'bd7ea546-fc54-48c4-a961-fa05a59b0675', '2026-04-12 00:08:11.929791+00'),
  ('e742bc28-7b80-4c38-a5e3-c1f896fcd6e4', NULL, 'build-firm-card', '9e674807-73e7-4bba-999f-594fa10dd36a', '2026-04-12 00:08:24.334802+00'),
  ('845a7b7d-9ae9-4e66-b22e-b89a1d139e0f', NULL, 'build-firm-card', 'd48b5474-483f-465c-8acf-7a3dedd7d17a', '2026-04-12 00:08:35.588618+00'),
  ('c1c00804-bddb-46e2-8eb8-6af3b1d7c634', NULL, 'build-firm-card', '5663150b-4cf2-4e18-993c-7e5621a690e0', '2026-04-12 00:08:57.837526+00'),
  ('d2eeeb7e-7fbc-4a72-a84c-94fe7c4256f9', NULL, 'build-firm-card', '2826930c-c758-47c3-8c16-7f7037b356a4', '2026-04-12 00:09:10.346383+00'),
  ('c1048a39-ca81-471f-860d-5abc47ecc658', NULL, 'build-firm-card', 'fea4b0cf-8c76-412c-be43-5a78072925fe', '2026-04-12 00:09:37.930906+00'),
  ('267256a4-69b2-433d-9feb-ed40d1b1df06', NULL, 'build-firm-card', 'd7cf912e-d9f2-424f-8028-29197c0f7a68', '2026-04-12 00:10:06.698578+00'),
  ('acbc239d-a3ef-4fc9-b168-f50e141cd3d8', NULL, 'build-firm-card', '6f06af32-84e7-473a-9ad8-2a34996188a7', '2026-04-12 00:10:39.911054+00'),
  ('61cf4aa7-fa21-4688-b53f-25298e0ce752', NULL, 'build-firm-card', 'e011a9aa-0b50-4dcd-990d-fb4a88936318', '2026-04-12 00:11:09.418405+00'),
  ('66b34b89-3080-4acb-b765-7640926a574c', NULL, 'build-firm-card', 'b9e39790-08ee-4900-ade1-d9b62594c44a', '2026-04-12 00:11:40.53089+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

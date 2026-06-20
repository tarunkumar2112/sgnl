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

-- Table: public.api_logs; rows 376-450 of 619
BEGIN;

INSERT INTO public.api_logs (id, user_id, action, firm_id, created_at) VALUES
  ('8e0768a6-741f-4871-9fa4-c8b78382bffb', NULL, 'build-firm-card', 'a1e774d7-66cb-48f4-8283-18ac238671ad', '2026-04-13 14:27:22.757583+00'),
  ('ced9f554-ee49-4e5b-b4df-e0065b9c0a8a', NULL, 'build-firm-card', '1dee4928-d80d-4312-99d2-a5f5419d726f', '2026-04-13 14:27:38.794529+00'),
  ('a299bfbf-bbf2-4aa6-8f49-f08c5f75a832', NULL, 'build-firm-card', 'fe08bb03-8784-4086-ad4f-8cc5ae50d51f', '2026-04-13 14:27:54.038063+00'),
  ('f8242c25-8049-4526-be74-0082367d8172', NULL, 'build-firm-card', '955b0012-470d-44bc-a50e-5b20a7441258', '2026-04-13 14:28:13.208903+00'),
  ('667595fc-bfae-43c2-8ae4-4937008af21e', NULL, 'build-firm-card', '669d09f2-7ce3-41fd-b1cb-6126b84f2ed9', '2026-04-13 14:28:29.51899+00'),
  ('3bf6d4dc-413a-40af-be90-7d7f944851c2', NULL, 'build-firm-card', 'f7cde907-4ae7-4f1a-8adc-217d963a75fc', '2026-04-13 14:28:54.511188+00'),
  ('c1fefb20-a39e-4764-8e73-48a28b5b6ed1', NULL, 'build-firm-card', '935978ad-92cf-494f-a786-66d41e1f300f', '2026-04-13 14:29:19.534343+00'),
  ('a1c0dd57-3918-4e09-929e-b56bbbfed5d4', NULL, 'build-firm-card', 'a7f02921-522b-4dd3-8a4a-ad830a5ae75b', '2026-04-13 14:29:44.737895+00'),
  ('0f46b1b3-72d5-49dd-a9a1-fb10ff5b6c3c', NULL, 'build-firm-card', 'a14b33ca-6c5c-4026-baca-f5d0c7c6c41b', '2026-04-13 14:30:03.603826+00'),
  ('8f97902d-3fdc-4d01-a994-4ca3bc6c183e', NULL, 'build-firm-card', 'acd94f34-c72c-4c87-aca6-2f894fdc53cf', '2026-04-13 14:30:19.255347+00'),
  ('572413aa-0568-4297-8df7-956898cba1e4', NULL, 'build-firm-card', 'fbbb980b-ada9-4891-9172-26d33289f212', '2026-04-13 14:30:31.372448+00'),
  ('309774dc-d1de-4d77-b7f1-dafcb1e23f78', NULL, 'build-firm-card', '2e74d845-e714-4404-84e4-d1fde4cfd743', '2026-04-13 14:30:59.574453+00'),
  ('50555771-b6c6-416e-97bd-d51c072f4a87', NULL, 'build-firm-card', 'cbb7e9ba-5591-425c-8175-6213528c6c8d', '2026-04-13 14:31:16.392697+00'),
  ('d616552c-3250-4a3f-ab01-04b9de663072', NULL, 'build-firm-card', 'e4570fe3-1b14-4e47-8a64-e647af4fe0d4', '2026-04-13 14:31:37.176492+00'),
  ('4469a1ae-b062-4169-a94c-f0b207df63c3', NULL, 'build-firm-card', 'b9353943-f96e-4a7a-90cd-957b5ba8a4b4', '2026-04-13 14:32:04.065122+00'),
  ('a0f321df-4df6-43e0-9978-194033a3e98e', NULL, 'build-firm-card', '29a25d4b-32cd-4816-af09-4dd597ff326b', '2026-04-13 14:32:24.993743+00'),
  ('ad5889b9-1d4c-47c4-9f1a-7c3376f82837', NULL, 'build-firm-card', '0ba80118-a701-4588-a425-b279534e762d', '2026-04-13 14:32:48.016197+00'),
  ('9f3d02ee-f52b-4922-8a96-672bca456cf3', NULL, 'build-firm-card', '6a9ef391-f955-4aac-9b36-d4dfc3a114ca', '2026-04-13 14:33:00.293203+00'),
  ('8aeb79ec-ae6a-4b9e-8dbf-863f436cd601', NULL, 'build-firm-card', '6b7afea9-a25a-410f-9fba-c296d5b623f7', '2026-04-13 14:33:22.103613+00'),
  ('5cf0c7bd-94c5-4839-bd24-981ea32554be', NULL, 'build-firm-card', '0f12b4d4-e434-451b-9742-c4232c81be81', '2026-04-13 14:34:02.910878+00'),
  ('f0133ec3-6c75-4e7f-b79f-3020620635e5', NULL, 'build-firm-card', 'a07bdaa5-cbc9-44e2-8b12-fcfc46355c38', '2026-04-13 14:34:49.169691+00'),
  ('69c94787-b13b-40ff-94e2-d309e4e7cf6a', NULL, 'build-firm-card', '3de742bf-2a74-4e0e-94ea-cb6c49d673b0', '2026-04-13 14:35:12.72042+00'),
  ('876c2d64-3890-4aa3-ab5e-c0ebb6c3e49f', NULL, 'build-firm-card', '6c57540f-8481-4f94-b6f9-51a718176584', '2026-04-13 14:35:34.152338+00'),
  ('a8690c1e-91e4-44e6-865e-67204de82058', NULL, 'build-firm-card', 'b329b190-e423-4d7f-a12e-c68c3f7f6aab', '2026-04-13 14:35:50.606039+00'),
  ('41e31ccd-ccc8-43c7-9995-2f6fd6ede964', NULL, 'build-firm-card', '7cff4344-add0-4f57-a584-2740887a7b1a', '2026-04-13 14:36:28.834889+00'),
  ('b64f85c6-2855-4551-9b7a-82deb40fe417', NULL, 'build-firm-card', '17051455-b558-425d-8e44-503f66187cd4', '2026-04-13 14:36:49.101719+00'),
  ('64358c4e-d3fa-4219-8513-d57c6070f82e', NULL, 'build-firm-card', '8ad15089-b6b4-4719-8ec1-2bcddabebcac', '2026-04-13 14:37:04.447113+00'),
  ('3d26836d-0fa3-476c-943a-d662a9f6738c', NULL, 'build-firm-card', 'b691d6ea-fa6e-4943-bcab-8a96d1ed4878', '2026-04-13 14:37:30.074629+00'),
  ('ac6e72ee-a63d-45b9-9367-f60fad8ecf4f', NULL, 'build-firm-card', 'e5e57697-fcd1-4721-84d3-7dfb4541a9b9', '2026-04-13 16:51:16.202035+00'),
  ('b5ca71f4-4b74-49b2-bf04-1ee413319371', NULL, 'build-firm-card', 'c8edf710-a1a0-40bd-93d8-f9cd97e44fd4', '2026-04-13 16:51:34.528451+00'),
  ('2c35f23d-77a2-419e-a3bf-20cab9ccbc5d', NULL, 'build-firm-card', '89fb9290-0b12-4fc4-8773-d9480942eff4', '2026-04-13 16:51:56.121303+00'),
  ('99a5deb5-fc35-4256-ac47-68f92eec82c5', NULL, 'build-firm-card', '9a07b09f-b55d-4e15-b332-793d919fcd53', '2026-04-13 16:52:13.500454+00'),
  ('a7aabb56-a9f0-4f15-bc47-82a24f7584d8', NULL, 'build-firm-card', 'd77d4935-937c-4b90-8223-19524bc55131', '2026-04-13 16:52:39.208649+00'),
  ('7d74f318-1ae0-4698-a6e0-b4241465ffe7', NULL, 'build-firm-card', '79d69c75-e815-4500-8f76-f35c6fc90067', '2026-04-13 16:52:53.624801+00'),
  ('0f3224eb-a173-447f-97c4-2e8df0dbc41a', NULL, 'build-firm-card', '34d375e4-1e6a-4c20-ac1e-e1b309e719f7', '2026-04-13 16:53:09.749622+00'),
  ('24a7dd6f-2d01-476e-b3ca-538e7cb12e9d', NULL, 'build-firm-card', '719fb42d-ec5a-4edb-9afd-cd324d047553', '2026-04-13 16:53:37.040348+00'),
  ('d5413bb2-579c-49f4-8c48-df1690ad8184', NULL, 'build-firm-card', 'fc759f68-681f-45e8-af08-4f8fedb50983', '2026-04-13 16:53:53.723252+00'),
  ('7dce85a1-4837-43e6-94e2-9d520216c804', NULL, 'build-firm-card', 'd76e7288-4828-44e3-855f-3161a0639f45', '2026-04-13 16:54:04.939214+00'),
  ('9d392b8d-0dbc-4d06-b1b8-abe2b729ea0b', NULL, 'build-firm-card', '94249a88-cc58-49d6-b1d2-e10cc1c89824', '2026-04-13 16:54:28.07895+00'),
  ('f2d6b3f1-f04b-49b9-a2b1-222ae90a1880', NULL, 'build-firm-card', '183c8b1d-09ac-46cc-837d-e8afec5748b0', '2026-04-13 16:54:44.824797+00'),
  ('795564d0-94f3-4868-a018-a99a22b090e2', NULL, 'build-firm-card', '249a1ec4-5f90-45c8-a2ec-d325b74836ea', '2026-04-13 16:55:02.937766+00'),
  ('c852eb9e-bd21-4dee-aa02-01a00d33fa71', NULL, 'build-firm-card', 'ca164cb5-9512-44f9-863b-ede1a7595fd3', '2026-04-13 17:13:36.73495+00'),
  ('38798391-3003-44df-be10-fd78780fe0f4', NULL, 'build-firm-card', '6c2fffa4-662b-486f-9626-436b636a2c14', '2026-04-13 17:13:57.030051+00'),
  ('82f59e02-c695-4170-b9c7-293efb7b3f07', NULL, 'build-firm-card', 'a3434efb-cf4a-4cc9-aa0e-4f6325d8d03e', '2026-04-13 17:14:49.752273+00'),
  ('130331b2-6070-4f67-8229-9c29c402e0be', NULL, 'build-firm-card', 'a9a6d6f7-1d24-4d28-a20d-428d4c6a79e8', '2026-04-13 17:15:09.316222+00'),
  ('903c6331-7a89-4c1b-a026-3be6fad126e5', NULL, 'build-firm-card', '42292491-0740-4740-8b2e-9cb2a3c88040', '2026-04-13 17:15:23.635231+00'),
  ('78a327ca-de67-415d-aafb-14c8de19c385', NULL, 'build-firm-card', '299a5703-8733-45f1-b3ea-e047252495bd', '2026-04-13 17:15:54.07769+00'),
  ('6379d2ca-fc07-4088-b26c-80b61e5ba43e', NULL, 'build-firm-card', '55a25537-562c-487f-9513-50a42988b01f', '2026-04-13 17:16:29.740367+00'),
  ('423ee878-fb06-40f8-9fa4-eff78cea319e', NULL, 'build-firm-card', '21656302-1869-4069-9fa1-f190a0eaea19', '2026-04-13 17:16:44.152171+00'),
  ('6b2182b3-88df-4686-967a-3bfa58eea8d7', NULL, 'build-firm-card', 'f5a9664e-f628-4769-8689-6507ca88ce7a', '2026-04-13 17:17:37.320039+00'),
  ('8fc304c0-c3ab-41b5-a490-e4b432a8a209', NULL, 'build-firm-card', '14556ff6-f433-4458-af2b-ba398b2be810', '2026-04-13 17:17:54.576578+00'),
  ('e45be01c-c02d-44d8-9f29-b978e3d7b7b5', NULL, 'build-firm-card', '97e5086e-3640-43f3-ab33-28326b76894b', '2026-04-13 17:18:14.716021+00'),
  ('643718e0-b1cc-404d-8829-1e4c959033db', NULL, 'build-firm-card', 'd6b660a1-ab74-49a5-8861-f91ba79af260', '2026-04-13 17:18:48.466681+00'),
  ('51bf9778-ff7a-4670-a117-4c69acf2b178', NULL, 'build-firm-card', '4a308349-d0f2-4f8a-81c2-9128dcbd0aae', '2026-04-13 17:19:11.814813+00'),
  ('fd876479-dbfa-4a79-aa7d-c45b688ba4d8', NULL, 'build-firm-card', 'e77d145e-81ce-4e6e-99d7-aab8f3dcbfcf', '2026-04-13 17:19:35.159245+00'),
  ('fff0711e-0976-49b3-8add-4bc1c647ec13', NULL, 'build-firm-card', 'bf675747-4024-480c-9929-a87694236ce3', '2026-04-13 17:19:51.814975+00'),
  ('fdb1bd8f-19b6-4b69-a0d0-6577adc882bd', NULL, 'build-firm-card', '5888666c-ff01-4cc5-93ee-7f63ad387c5d', '2026-04-13 17:20:06.472139+00'),
  ('9ce10502-f0dc-4937-b91c-99532f25fbce', NULL, 'build-firm-card', 'aa65f50e-2f74-4c0c-9a14-30dad5e43ae3', '2026-04-13 17:20:38.849293+00'),
  ('62095b11-0a8f-4958-84d5-bb5027f9919e', NULL, 'build-firm-card', '47ed50ff-ab1e-456d-8526-55c724d5c015', '2026-04-13 17:21:05.592252+00'),
  ('57eb57af-c711-4674-9bb0-12d683b68ce7', NULL, 'build-firm-card', 'e90c6055-cbd7-4cec-96f2-283815d75f79', '2026-04-13 17:21:17.599913+00'),
  ('e43a5e47-1f96-4ee8-a5dd-ab21a4b73c0e', NULL, 'build-firm-card', '0532e7a3-c219-476d-9b91-ef9de151ab41', '2026-04-13 17:21:32.708695+00'),
  ('6d0e4e7f-9561-4f36-b5c0-e898700c2ff0', NULL, 'build-firm-card', '17292108-800f-46cb-8098-98a8225c1a50', '2026-04-13 17:21:58.426483+00'),
  ('a6fd7f97-3ab5-45d6-aa10-cf3529f2128f', NULL, 'build-firm-card', 'bba38ac2-ec1f-4460-a2df-0efa655ef6f8', '2026-04-13 17:22:20.924194+00'),
  ('2e5dd150-bb63-4e9e-8d8e-cc57fd064817', NULL, 'build-firm-card', 'be7d4f76-6699-46cd-aa23-9b597cbdacf0', '2026-04-13 17:22:35.600294+00'),
  ('20a5c333-37ed-442f-a625-c9c0a066c298', NULL, 'build-firm-card', 'dfbecd6b-b2ce-43ab-950a-e550a2ca78ed', '2026-04-13 17:23:11.787385+00'),
  ('6a7eef92-6a9c-4210-9962-9a222e1be0b2', NULL, 'build-firm-card', '7e09cc6e-aeb0-4932-b68f-f07876062672', '2026-04-13 17:23:30.152341+00'),
  ('e2aee305-6de0-4aa8-b0cd-4cb5a6e740a3', NULL, 'build-firm-card', '599ccd04-f5e4-45bd-885d-9bdf47668a0a', '2026-04-13 17:24:05.594483+00'),
  ('d5b89abe-a25d-4dff-9601-dee0c0c08241', NULL, 'build-firm-card', 'fa7e1c64-87b9-4350-bd7b-ac4178ab15ed', '2026-04-13 17:24:58.478284+00'),
  ('008e1f9e-a1cf-45b9-9546-027b625e6ff2', NULL, 'build-firm-card', '9ff30213-114b-45ba-b568-4477c2131d6c', '2026-04-13 17:25:37.810499+00'),
  ('882bee41-580b-4b70-bb24-83ec2eec2502', NULL, 'build-firm-card', '25ede785-8162-4ecd-975b-c8cd905fb65c', '2026-04-13 17:26:02.966285+00'),
  ('9ee5d6c8-6dae-4b66-90a6-14c34c72a1a9', NULL, 'build-firm-card', '64b0cf7c-e6de-4d30-92cc-c182b6f38b35', '2026-04-13 17:26:42.906487+00'),
  ('33fb083c-6f51-438b-92a0-01b7946d055b', NULL, 'build-firm-card', '24f9bf1a-fd3b-438e-b822-8765c73a445f', '2026-04-13 17:27:41.05785+00'),
  ('8e2934d3-4df3-4d6d-a0ec-65bc5a93e62f', NULL, 'build-firm-card', '9495ad78-a68a-461a-898e-943397e34ce8', '2026-04-13 17:28:06.673337+00'),
  ('0543c8b2-9cf7-46d2-a199-54eec5252165', NULL, 'build-firm-card', '8e59fb8e-bfc0-483f-941a-e4c28d0d9eb2', '2026-04-13 17:28:38.043743+00'),
  ('e9d5b109-7a03-4b02-9579-617bbc9779e3', NULL, 'build-firm-card', 'aa80cedb-f754-400a-bc0e-9928caccdc73', '2026-04-13 17:29:12.800791+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

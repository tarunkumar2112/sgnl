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

-- Table: public.api_logs; rows 451-525 of 619
BEGIN;

INSERT INTO public.api_logs (id, user_id, action, firm_id, created_at) VALUES
  ('b82c5767-9009-4fb6-b5fa-8a2bcd1ebbda', NULL, 'build-firm-card', 'e602deb4-5b35-42e7-a9b4-a2644a671211', '2026-04-13 17:29:45.649988+00'),
  ('b0597813-31e5-4511-947e-b49b832c5559', NULL, 'build-firm-card', '6111f3ab-c1b4-4845-944e-00771f522a1c', '2026-04-13 17:30:14.618705+00'),
  ('84cc19a7-6fad-48ec-9409-4705728893ef', NULL, 'build-firm-card', 'fa4ec003-c8d6-492e-b434-b88c21dc4abd', '2026-04-13 17:30:43.506295+00'),
  ('be88c81e-3d7e-4f5e-86ee-9dae2d8280ea', NULL, 'build-firm-card', 'c0642543-9687-4524-b743-0bce8c64925a', '2026-04-13 17:31:11.194848+00'),
  ('eeaadb98-8387-44e7-b61b-39d0da3acd9a', NULL, 'build-firm-card', '8e2beec4-7a81-4b70-bbe2-b5c6d563baf6', '2026-04-13 17:31:44.558664+00'),
  ('6cba4dac-904e-45a7-90e9-a9492b98b13e', NULL, 'build-firm-card', 'a3d51ab7-710a-4e1b-accb-dda09e25a4e8', '2026-04-13 17:32:14.72766+00'),
  ('5042f2f0-d14f-4542-8a64-04769a1b28b9', NULL, 'build-firm-card', '240e79d8-afa2-425a-9738-8ff811521b4d', '2026-04-13 17:32:38.132582+00'),
  ('b2a81d2a-2804-4a02-a48f-7f60e4f9a377', NULL, 'build-firm-card', '5be6dce3-8db0-42fd-ad6f-b5b9dfc741e1', '2026-04-13 17:33:22.771846+00'),
  ('6c6bfc09-e142-4631-b66c-462e9ead06bd', NULL, 'build-firm-card', 'a83ac959-a1c7-4552-9a20-b9bdfb7a38bc', '2026-04-13 17:33:54.299159+00'),
  ('e8ab7814-d5ec-40ce-b6e8-347b9858536e', NULL, 'build-firm-card', 'c63bff14-fe08-4f43-8a3f-1411f5c9a8ab', '2026-04-13 17:34:20.179856+00'),
  ('f31ab6fc-8a6a-4df2-84e8-b822476daad2', NULL, 'build-firm-card', '2422afae-67be-4d89-931d-b3d2b837a041', '2026-04-13 17:35:24.400809+00'),
  ('961ca918-c099-448e-9d7b-6b8032a19a4e', NULL, 'build-firm-card', '0c778849-5b7c-4adf-86b4-b2f775c9ef4e', '2026-04-13 17:35:55.436386+00'),
  ('dc0629ea-c446-47a3-8edc-bcb360a817d9', NULL, 'build-firm-card', 'ca3fb4be-2a40-4410-982a-64f3709af85a', '2026-04-14 10:19:06.581454+00'),
  ('4bb5583d-192e-491c-9867-06c53852556f', NULL, 'build-firm-card', 'fecd378a-a43d-4718-91ec-63a709174cb3', '2026-04-14 10:19:18.754534+00'),
  ('16d6085f-3977-47dd-acfb-5b81e55c5736', NULL, 'build-firm-card', '7cfb853a-83d0-4f08-9929-47ba73987765', '2026-04-14 10:25:02.442893+00'),
  ('30c950a8-8d1e-419e-8423-e1f36439d4c7', NULL, 'build-firm-card', 'b36d9f36-8298-4cfa-9e68-3d05335de045', '2026-04-14 10:25:27.033547+00'),
  ('0cfb91b7-e3ca-4f50-b1ab-f761c920c1e0', NULL, 'build-firm-card', 'f6247c3d-7ef2-4310-a2b1-44e26f3ceda5', '2026-04-14 10:25:52.708648+00'),
  ('0ae50129-e8ee-4306-8df7-6c0c0fba0602', NULL, 'build-firm-card', 'b9543609-329b-4b56-94a7-f4188dfb49bc', '2026-04-14 10:26:17.746349+00'),
  ('a497b60b-b130-42d3-b1b2-dd88ddb83849', NULL, 'build-firm-card', 'd0dde546-9e12-4768-a055-5c3cfb7c56c3', '2026-04-14 10:26:47.599232+00'),
  ('4928ed3f-426e-4e8c-9107-70a59fecb7b9', NULL, 'build-firm-card', '91dc24f3-42f4-4f0c-b03a-ac90cb71d814', '2026-04-14 10:27:09.272562+00'),
  ('7c080932-ab61-47b2-bc21-8b39cc3c1ca6', NULL, 'build-firm-card', 'c2cf4e62-c099-4297-84e4-e9f924c54f55', '2026-04-14 10:27:44.29716+00'),
  ('e0886048-544d-4c04-9582-5d4cf55a128f', NULL, 'build-firm-card', 'b914d4fc-c4e9-48b3-8651-716cc9569974', '2026-04-14 10:28:14.478927+00'),
  ('36581910-9297-4a67-95c7-f70a4d8e4dc5', NULL, 'build-firm-card', '0153ef99-468f-4cdf-b4a0-785b8c875efc', '2026-04-14 10:28:56.950358+00'),
  ('4185f1d6-fcf5-40a2-8d16-04204dcd8502', NULL, 'build-firm-card', '491c8fcc-67ce-4413-870f-8d79a6de5517', '2026-04-14 10:29:22.008186+00'),
  ('fe886f18-62b1-4150-883a-6811307c7796', NULL, 'build-firm-card', '3bef387c-5e2c-4d26-b69c-db68911b5ae5', '2026-04-14 10:29:51.525944+00'),
  ('1b876026-f91a-43e2-ab15-a8da7b60613a', NULL, 'build-firm-card', '71aa0372-346c-478e-91c1-8563617b2572', '2026-04-14 10:30:21.954191+00'),
  ('457627e1-3b4b-4cf4-8288-d9ef9cff5de7', NULL, 'build-firm-card', 'bff4566e-c8b6-4263-93be-67c964890bc2', '2026-04-14 10:30:58.904479+00'),
  ('51fc670e-ecb5-43e0-b44e-2e0ca5064f71', NULL, 'build-firm-card', 'eec80c65-5913-434a-97b7-d00410619439', '2026-04-14 10:31:29.367784+00'),
  ('09c06cef-30bc-4a89-83f2-0a70e4e27411', NULL, 'build-firm-card', 'e7456166-517f-48ed-8029-ca838b4c1826', '2026-04-14 10:32:07.251975+00'),
  ('d2e4c0f8-f3b9-41e2-af76-6f9b34eef8ec', NULL, 'build-firm-card', '45aa4af9-9b54-4020-8412-b50f3e21205b', '2026-04-14 10:32:38.814313+00'),
  ('070eebba-749f-4875-ac32-4c4ab655bba0', NULL, 'build-firm-card', '4c80d5ce-4104-4373-844a-b294228b6d2c', '2026-04-14 10:33:01.20251+00'),
  ('5148db72-af47-4de3-928f-0cd46e80c26a', NULL, 'build-firm-card', 'f03b4b51-2c10-4ab7-9f4f-b7776c60ef15', '2026-04-14 10:33:37.076343+00'),
  ('48f2bf71-7b35-4d10-973c-88efb7437939', NULL, 'build-firm-card', 'cf201290-f05c-4a01-ac33-7c6cefdb2f25', '2026-04-14 10:34:01.736911+00'),
  ('6a92fc82-3aa9-4c66-93c2-711ed65c61f9', NULL, 'build-firm-card', 'd53a567c-fb31-49dc-963e-0639170d72aa', '2026-04-14 10:34:32.518249+00'),
  ('e8965810-dfa7-47b9-bbcb-6dad0d4cf146', NULL, 'build-firm-card', 'e7cf5d61-14e0-4ece-9456-34066e9b3fc2', '2026-04-14 10:35:03.383176+00'),
  ('3f3411a6-2054-4c54-8356-8101c6d2b7cb', NULL, 'build-firm-card', '64f3ba59-8c2c-4368-80ec-ed30f82b1f7f', '2026-04-14 10:36:17.887696+00'),
  ('9949c53f-98fc-49d8-9375-041aa8d64cdf', NULL, 'build-firm-card', '3201b3cd-2651-460b-b8fe-c99fba979049', '2026-04-14 10:39:21.156399+00'),
  ('2900586f-5d43-404a-b531-6b86a9239af8', NULL, 'build-firm-card', '39a760ff-5be2-47b1-9f69-becae027b743', '2026-04-14 10:39:54.288263+00'),
  ('068b055e-510b-4011-b902-536803d619c9', NULL, 'build-firm-card', 'b52e0d77-4ef1-480b-a622-a3744fc937fb', '2026-04-14 10:40:26.319123+00'),
  ('b09fdefd-25bf-4fe0-950d-4e7ea262bf72', NULL, 'build-firm-card', '33482427-abae-404f-9302-21ebed250fb6', '2026-04-14 10:40:55.532413+00'),
  ('0757172a-fd51-4086-894f-5c5c893f76a8', NULL, 'build-firm-card', '78b194ae-8fca-4c51-b724-bba3144334c5', '2026-04-14 10:41:29.907483+00'),
  ('1186ea6a-1b96-4399-bd38-0ff47582957f', NULL, 'build-firm-card', '7d537198-83d9-492e-a073-7ca7bb6c1bde', '2026-04-14 10:42:07.396303+00'),
  ('4ab381f5-1944-4653-9e63-679ef1d6f780', NULL, 'build-firm-card', 'de82872f-867e-4d1d-9df8-bf4488e7e085', '2026-04-14 10:42:29.360927+00'),
  ('92cc885e-7f08-412d-8bae-9f4e22f61d55', NULL, 'build-firm-card', '98a88a0a-ec35-4bfe-bc18-068b0e9f238f', '2026-04-14 10:42:54.433121+00'),
  ('c00cdc38-f5d2-4309-94d1-c5ef9be98873', NULL, 'build-firm-card', '22109809-e9bb-44a3-b61b-f04f7a466972', '2026-04-14 10:43:35.945694+00'),
  ('400037dc-d6cf-42a3-8381-38ed909874d3', NULL, 'build-firm-card', 'e035921b-bb36-4ac0-8ede-608e46a98ff2', '2026-04-14 10:44:10.088502+00'),
  ('02cec57f-36c9-43a6-a799-4ef415a18dcf', NULL, 'build-firm-card', 'f2ea7e2c-46b2-4842-8002-bd24484f34db', '2026-04-14 10:44:36.30238+00'),
  ('303fee88-745f-4494-99e4-d42eb1cc0dac', NULL, 'build-firm-card', '521528a1-028b-4474-aa9d-c90164a922cb', '2026-04-14 10:45:10.480859+00'),
  ('0f446350-63f7-41cd-8109-5c2d533a468e', NULL, 'build-firm-card', '5dbd7ba1-3481-4cb2-a6c2-b8aac7ad5944', '2026-04-14 10:45:48.598624+00'),
  ('1a9a0143-bb36-4537-99c4-f3d8a0030cfd', NULL, 'build-firm-card', 'fe0f9daf-d8d4-45cb-915b-b9ffd443c191', '2026-04-14 10:46:08.506796+00'),
  ('31407890-dd1c-43d1-afa2-e50f528dd94c', NULL, 'build-firm-card', '9ceb03ce-3c8b-421b-917e-61603e801b00', '2026-04-14 10:46:45.101762+00'),
  ('103e4e11-1007-425b-bd8d-2c52f8af880f', NULL, 'build-firm-card', 'cfe9390c-26f6-40e2-bc9a-6384e87fdd7e', '2026-04-14 10:47:21.157716+00'),
  ('8d5d04e0-c60e-425e-8360-3118e8aaa9bb', NULL, 'build-firm-card', '09c673b4-5bdf-448f-8a24-4aea8cce8076', '2026-04-14 10:47:51.09098+00'),
  ('270da3bb-d707-4398-97ce-6fe4d5943244', NULL, 'build-firm-card', 'dc4542c0-ae76-4778-b536-c83e504e25c7', '2026-04-14 10:48:25.876899+00'),
  ('1c4a62f5-9a2f-4251-9b00-49a69c6d6d68', NULL, 'build-firm-card', 'c89bb4b1-ee65-453f-abbf-54aad712e69c', '2026-04-14 10:51:40.485317+00'),
  ('2c5faebd-e722-4f7b-95d2-eac630581611', NULL, 'build-firm-card', 'e5d12cb1-481b-44d2-a6dc-51bd681ba693', '2026-04-14 10:52:04.648448+00'),
  ('b83a52bf-4e51-45ab-a403-29d3da9f2b94', NULL, 'build-firm-card', '406d00bc-3361-4813-bc18-ed6ede7f159d', '2026-04-14 10:52:43.273226+00'),
  ('34881d2f-7052-464b-9ada-7c0fc0230074', NULL, 'build-firm-card', '2f07dc90-092f-48a5-ba01-ba1e46aa1cef', '2026-04-14 10:53:07.368885+00'),
  ('62a98f4c-a274-431d-ba01-64d9299d3396', NULL, 'build-firm-card', '79bcac52-dbbc-457a-9d27-192c188fce61', '2026-04-18 11:58:27.674749+00'),
  ('67d6dd0c-4e37-4598-89d6-a16a7fe1652a', NULL, 'build-firm-card', '9f7646c5-751a-4e87-a2e1-4cd7a71f4f11', '2026-04-18 11:59:14.99098+00'),
  ('72577ff9-5184-487f-b988-86d910352a8f', NULL, 'build-firm-card', '6e35e7ac-390b-4c3e-990a-f19b97b31f9e', '2026-04-18 12:00:03.34719+00'),
  ('ef549fa7-e583-4b6a-9df7-3a36cf3b4707', NULL, 'build-firm-card', '521139df-1d53-467f-a5a2-c49d04b6a39d', '2026-04-18 12:00:49.93564+00'),
  ('0859ce87-8f07-4734-a480-b9b9a5e1f003', NULL, 'build-firm-card', '143b5672-92e0-4a30-840c-ca9363857092', '2026-04-18 12:01:10.428572+00'),
  ('f934eb50-5d8e-4acd-adb2-1c507d886727', NULL, 'build-firm-card', 'c4d0c6df-d5cc-43c4-824b-8398347afad4', '2026-04-18 12:01:32.032514+00'),
  ('6f9e4fba-d06f-408e-a3c0-121ced667a37', NULL, 'build-firm-card', '6c68c15c-5974-4b5c-97e6-221f196dd5f0', '2026-04-18 12:03:20.27514+00'),
  ('66bc0a54-7175-46f9-98d1-e9c09652bfca', NULL, 'build-firm-card', '55a9b17e-e1a6-4a75-996e-efab86746b35', '2026-04-18 12:04:27.710152+00'),
  ('ac7a937b-7181-49ea-9743-ab2f9283f1f9', NULL, 'build-firm-card', '61d85022-79b3-447d-b3fd-1a1958ea4356', '2026-04-18 12:05:21.843793+00'),
  ('e3c7686e-30fc-405c-b421-2e6438c37682', NULL, 'build-firm-card', '28805829-efe2-49a8-ae30-20bdc5d936a3', '2026-04-18 12:06:16.250046+00'),
  ('7e752853-4aac-47c9-9d2e-df0b76e58407', NULL, 'build-firm-card', '6ee118e9-94d7-4977-a9bd-57ed2c013cb3', '2026-04-18 16:32:44.221401+00'),
  ('1c02471e-9254-49c3-be19-95ac448a8038', NULL, 'build-firm-card', '33102744-c9a0-481f-b9a4-b021b99246a1', '2026-04-18 16:32:52.720001+00'),
  ('a3feb177-00d6-461b-867b-a75240f9f361', NULL, 'build-firm-card', 'fb6bbdff-fa69-4208-ac6e-f932bbe12384', '2026-04-18 16:33:08.017666+00'),
  ('7cb39044-cabc-4d50-b81a-355163ab272b', NULL, 'build-firm-card', '7ba0721f-d638-43bc-a9ff-1b93dde35d0f', '2026-04-18 16:33:17.632939+00'),
  ('3e8fb7b6-ec84-4406-877f-f42e45228f6b', NULL, 'build-firm-card', '14bf84d2-0bc0-4a81-83cc-829d0ce5bfcc', '2026-04-18 16:33:34.574724+00'),
  ('d48f43a0-5f02-4468-9cf2-b79b526163df', NULL, 'build-firm-card', 'a34cbc11-6dce-44f2-b2de-14327416771d', '2026-04-18 16:33:48.226663+00'),
  ('cade7636-40d7-4e3e-8c07-5a669490168b', NULL, 'build-firm-card', '3004f0ce-0c35-41fe-93a0-2581c07ba154', '2026-04-18 16:33:59.613278+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

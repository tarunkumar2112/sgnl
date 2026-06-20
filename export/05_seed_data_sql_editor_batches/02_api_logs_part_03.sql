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

-- Table: public.api_logs; rows 151-225 of 619
BEGIN;

INSERT INTO public.api_logs (id, user_id, action, firm_id, created_at) VALUES
  ('bd700abe-30dd-43aa-9129-9c038a28ed84', NULL, 'build-firm-card', '2e22a3d3-b0ee-40f7-a7b4-d1db1d556aa5', '2026-04-12 00:12:20.349659+00'),
  ('1f7ed339-8143-4a05-8c65-6fa4c8b81c60', NULL, 'build-firm-card', '9aa0d930-e005-4083-b352-30802611dd41', '2026-04-12 00:12:56.595299+00'),
  ('ae5db3db-a3c8-4306-b0f9-4177c1439d41', NULL, 'build-firm-card', 'fd82ee01-56d3-4ab1-aedc-273816208ff8', '2026-04-12 00:13:14.563185+00'),
  ('f3e17f48-cc68-43ec-8016-c7a39f6065de', NULL, 'build-firm-card', '83c2cdae-a630-47b5-9d67-fd14385c273c', '2026-04-12 00:13:25.082465+00'),
  ('e5e195b2-225f-4667-a27d-ad879290ee8a', NULL, 'build-firm-card', '0180aa97-749b-431b-bf80-b90118847946', '2026-04-12 00:13:44.591408+00'),
  ('7f19371c-d367-4acb-ba79-d58aefef76ed', NULL, 'build-firm-card', 'c8a40a8d-9251-4810-aeb7-cb29a49d3249', '2026-04-12 00:14:01.499657+00'),
  ('2dbfbaad-7429-47ec-96d3-6360f727464d', NULL, 'build-firm-card', '222cfbb4-3340-41b0-bc00-363e8a3d8bc5', '2026-04-12 01:31:52.656804+00'),
  ('045bf0cd-df70-4a43-8dfb-7e3aa99d7829', NULL, 'build-firm-card', '09bc9276-2394-4ceb-99b4-4201f17815d4', '2026-04-12 01:32:16.260891+00'),
  ('5ee1d5c9-f599-4202-b222-367452821b99', NULL, 'build-firm-card', '7dc79641-70b7-46d0-b9ea-c82bf32b6b69', '2026-04-12 01:32:42.41762+00'),
  ('d76d9019-d8e9-4568-b8bf-c5f57501f296', NULL, 'build-firm-card', '7dc79641-70b7-46d0-b9ea-c82bf32b6b69', '2026-04-12 01:42:20.258151+00'),
  ('e04b8602-c5de-4fb9-a0f8-c468851f5dab', NULL, 'build-firm-card', 'd566cc2d-adf7-4bcc-b277-1de9cb125bb0', '2026-04-12 01:42:45.949269+00'),
  ('6b538290-be0d-411f-a01f-e63378c00ff8', NULL, 'build-firm-card', 'f5d7b07d-8b5c-41b9-83d8-8a426e166e0c', '2026-04-12 01:43:14.76265+00'),
  ('ac577c0a-d9d8-47ac-825c-49dc940f7048', NULL, 'build-firm-card', 'b04c5c00-a527-43d3-8785-c1901888f5db', '2026-04-12 01:43:50.707988+00'),
  ('c073f112-44b4-4367-97e6-1cf592ae3eaf', NULL, 'build-firm-card', '3d8562b7-1c60-4319-94b2-35e94b219b6f', '2026-04-12 01:44:13.401709+00'),
  ('7074520f-95ac-4127-b8f2-475e8d583441', NULL, 'build-firm-card', '7e5e237e-0527-4768-bf53-ed7973c12fe6', '2026-04-12 01:44:39.304426+00'),
  ('0ef64aac-7f58-4508-ab84-4f854eb3d90e', NULL, 'build-firm-card', 'ccd3cd26-d150-4deb-a530-0e49ad3c9875', '2026-04-12 01:45:01.846126+00'),
  ('ac67c972-2c41-4fcc-8f86-4200d16d4ad2', NULL, 'build-firm-card', 'c07e6e98-b852-497a-a322-587a693764db', '2026-04-12 01:45:23.799407+00'),
  ('5cf0a3e1-0839-430a-979f-5c3baf826dcc', NULL, 'build-firm-card', '933b43d3-5c86-4f75-9e0a-aab49e7e1625', '2026-04-12 01:45:55.543842+00'),
  ('227dc8e0-0626-4156-80dd-4bf6b03b3bf3', NULL, 'build-firm-card', '0995afae-682c-455d-9b1c-59007d0f85eb', '2026-04-12 01:49:19.098255+00'),
  ('a2c47c7f-a059-4844-87ec-a1acad37ebb2', NULL, 'build-firm-card', '28fa8113-3774-4da0-9b40-806ce2da76fb', '2026-04-12 01:50:25.099891+00'),
  ('50e94405-e71e-4715-b49e-c1fca291df0a', NULL, 'build-firm-card', '8ea6c9e3-84fa-46df-94ba-fd1b6e6bb5a8', '2026-04-12 01:51:00.41265+00'),
  ('ece686a8-bd11-4435-987a-eb0b9f15db1e', NULL, 'build-firm-card', 'da6222de-c881-49c2-a21f-100c580aa9fb', '2026-04-12 01:51:29.276854+00'),
  ('3734fc00-4e34-4fb0-9659-abcefe16b4ac', NULL, 'build-firm-card', '1821561f-263a-47f8-bcf5-4baaac446673', '2026-04-12 01:52:02.939181+00'),
  ('2d7af93b-e7e0-453b-b8d8-3598f02c9d95', NULL, 'build-firm-card', 'deb07d3d-5687-476e-9555-807b6cb0f558', '2026-04-12 01:52:28.557571+00'),
  ('a17fcd19-5996-4235-a84c-1fce42e0be84', NULL, 'build-firm-card', 'afd8fcd1-a3a7-4b45-a91c-46a3fbf96ce7', '2026-04-12 01:52:58.668165+00'),
  ('c456a98f-0be4-4a89-baf4-6a967eee8fc1', NULL, 'build-firm-card', '207249e8-23f0-41da-813f-fbdaee5e69e2', '2026-04-12 01:53:22.962606+00'),
  ('46c55dd4-c7a3-44fc-a2ce-e5e06e2df8fd', NULL, 'build-firm-card', '76929084-8909-408c-b8d0-766150c1fcd1', '2026-04-12 01:53:52.073118+00'),
  ('75403970-c8c4-46e4-8c93-99543a2ebad6', NULL, 'build-firm-card', 'c9277790-b858-47fe-970b-c6b02a7b6255', '2026-04-12 01:54:15.646832+00'),
  ('3d995847-26d0-4b10-ae93-20071879df87', NULL, 'build-firm-card', 'd8aab38f-ffab-44ff-9fa3-1e142955c350', '2026-04-12 01:54:35.666004+00'),
  ('58a828f0-36c7-44e7-b795-5cf256f1c5c6', NULL, 'build-firm-card', '6d15c534-b6fd-494f-9392-2bd19f588aee', '2026-04-12 01:55:47.466052+00'),
  ('3780e1ba-a909-4acb-b2b6-17fafca6f3a1', NULL, 'build-firm-card', 'b13316c5-42f6-483c-a8fc-258749231cc5', '2026-04-12 01:56:34.358067+00'),
  ('f0663bcb-2998-45c3-b7d9-cc3689e95898', NULL, 'build-firm-card', 'f6abaa35-8e0a-483d-9d5b-1a18c6b14611', '2026-04-12 01:56:56.010736+00'),
  ('f68641c4-7ecd-4b5a-9b11-83dd75d35bac', NULL, 'build-firm-card', '4452b9a2-67fb-4e89-b0cd-158cd9126cd0', '2026-04-12 01:57:19.2064+00'),
  ('a82133bd-1301-4076-8259-b82247c221ea', NULL, 'build-firm-card', '05ec6c8e-5f9f-4d63-ab97-139296e1ff87', '2026-04-12 01:57:52.77384+00'),
  ('24a4bc67-fbcc-4b52-b13d-68b0bf3d55fb', NULL, 'build-firm-card', 'a3afbf05-b51f-44b5-a9a8-0de277f9ef3d', '2026-04-12 01:58:25.502935+00'),
  ('89691906-2c38-4d10-affe-95545e669114', NULL, 'build-firm-card', '3efd88e1-41c2-4698-b530-3a45bb19f718', '2026-04-12 01:59:08.992903+00'),
  ('658c6e29-f1ac-44f6-8350-569c167b3c49', NULL, 'build-firm-card', 'f9dc65c3-adca-4932-912e-79b246dc2831', '2026-04-12 01:59:41.1874+00'),
  ('59df74c3-0cac-4d20-9d97-062db5149285', NULL, 'build-firm-card', 'b8ada936-bb69-4af0-9e08-1fea1f9971ba', '2026-04-12 02:00:20.597544+00'),
  ('86ac209b-5eb2-4b1f-9d41-f41d73a27e64', NULL, 'build-firm-card', '62774bcb-d76d-4504-9759-83028f66acc6', '2026-04-12 02:00:39.364082+00'),
  ('bbc02a10-cadc-40ed-9fcd-9c1566a8da12', NULL, 'build-firm-card', '56d6c76d-8256-4f93-acc8-0e3ea2b221cb', '2026-04-12 02:01:04.332404+00'),
  ('fdf03e57-c43d-4094-877d-455767afdaeb', NULL, 'build-firm-card', 'f86d91ac-27e6-46ec-9fda-ff4793789706', '2026-04-12 02:01:39.502785+00'),
  ('9ebef586-7f4d-45d5-b8fe-229c121f29a6', NULL, 'build-firm-card', '3b6d771d-7bed-47de-b764-49b44332cc62', '2026-04-12 02:02:08.939007+00'),
  ('4b113342-8319-44d4-88df-96cc08b695e0', NULL, 'build-firm-card', 'a94c8341-fbd1-4931-9ce7-88fbc2ab540a', '2026-04-12 02:02:48.757894+00'),
  ('73f10c49-95a2-4bc6-a40d-2de5cc464a63', NULL, 'build-firm-card', '74c45a33-0e0e-420e-a401-3925d3609be3', '2026-04-12 02:03:16.377747+00'),
  ('e821f208-0375-4771-a14a-5d1a6417f5e7', NULL, 'build-firm-card', 'fe10d4e8-889f-4f8d-97a7-dec26a809fca', '2026-04-12 02:03:49.161009+00'),
  ('cb0e2b04-b5b5-43ec-a580-d4bbbe33a1e2', NULL, 'build-firm-card', '37d4e6d0-2583-4c78-baea-36fa96dd218d', '2026-04-12 02:04:18.328883+00'),
  ('d9ee5f0d-ac83-49ab-8330-4570170baea6', NULL, 'build-firm-card', 'ba794956-cc22-494f-ad63-61275e0aacba', '2026-04-12 02:04:39.253811+00'),
  ('1e21ebe0-cae6-4e98-86cc-057f2e571990', NULL, 'build-firm-card', '689a7038-46de-48c8-bc48-21cc2889ae65', '2026-04-12 02:05:46.860952+00'),
  ('8a727f7d-1f9a-45b4-9dcd-680b2e699845', NULL, 'build-firm-card', 'e0edb535-20e8-4538-a9e8-072f4ac5060a', '2026-04-12 02:04:59.826009+00'),
  ('ca466459-2f69-495e-b90f-9705345901b0', NULL, 'build-firm-card', '5c6960ca-ec3f-4001-b8fe-cd3bab19f8db', '2026-04-12 02:05:23.31464+00'),
  ('8d3ebd11-c286-44a5-81f1-43a9bec9873e', NULL, 'build-firm-card', '3650734d-b0a6-4bb1-abab-5e4cbfdc3ba6', '2026-04-12 11:30:49.244462+00'),
  ('d05c6361-5099-4c24-af6b-3c67f3848ddc', NULL, 'build-firm-card', 'ccb53d5b-b455-4a88-af80-009ec82d40da', '2026-04-12 11:31:34.619342+00'),
  ('7b50643d-15d7-4f7f-89be-39ad5c20af35', NULL, 'build-firm-card', '443a3ffd-a84b-4813-af34-3116ab2ce277', '2026-04-12 11:31:57.527152+00'),
  ('763ca9d2-0222-483e-97f7-300fc756dc64', NULL, 'build-firm-card', '8d0557ed-97d4-4470-bda1-876299d62254', '2026-04-12 11:32:22.162117+00'),
  ('a53e71e1-5c39-48ac-b1e5-a153c3932608', NULL, 'build-firm-card', '6d35879c-e42e-4628-83f2-ed657bcec991', '2026-04-12 11:32:58.714558+00'),
  ('4e0aba35-0672-4b1e-8add-fd62291bbe1b', NULL, 'build-firm-card', '71015aa1-2e3f-4e87-8613-ec06dbc8a1c2', '2026-04-12 11:33:34.097602+00'),
  ('334e44e0-17dd-4f5c-bc10-dab7d0b1a82b', NULL, 'build-firm-card', '94db5805-6a50-4686-9517-a2d61d156616', '2026-04-12 11:34:02.415471+00'),
  ('f26ca242-aeb6-4d9a-98a4-f0551d531313', NULL, 'build-firm-card', '60ef3ac0-f7e0-4ee8-b878-e5514aa2a774', '2026-04-12 11:34:20.096258+00'),
  ('2ad4a965-69ca-4c7e-a509-1a4cd63d1c7e', NULL, 'build-firm-card', '80141915-4aa6-49be-ab1e-632a5c9fbefc', '2026-04-12 11:35:05.298873+00'),
  ('a9176508-84af-4f72-9166-be6e0cd07fd9', NULL, 'build-firm-card', '5ff55fe8-6e78-4a6f-b590-485cf6df31d3', '2026-04-12 11:35:36.862569+00'),
  ('aba5a5ec-f5a4-49f8-a054-e80279354964', NULL, 'build-firm-card', '9fc8aa00-6eee-4fe2-bbfb-50895ac7ad6b', '2026-04-12 11:36:24.598602+00'),
  ('a26ce598-7580-487e-971c-12153112f5c7', NULL, 'build-firm-card', '75e9d750-3a45-4330-8879-13343d03acd8', '2026-04-12 11:36:48.123099+00'),
  ('351600da-74b0-460e-bb1a-9d13211db4cb', NULL, 'build-firm-card', '296dd586-5919-4740-b056-44d61c09e007', '2026-04-12 11:37:10.158859+00'),
  ('82241e70-7ad2-4c2c-9687-d1df6c0477a6', NULL, 'build-firm-card', '4b243d15-d975-467a-9937-54867129ebb6', '2026-04-12 11:37:31.88573+00'),
  ('599ef217-f061-45bd-a185-1cb6f0348044', NULL, 'build-firm-card', '8571c875-1e8d-460c-a221-3e258d5b4df4', '2026-04-12 11:38:02.974315+00'),
  ('61392d9a-ee45-4f4d-89aa-3504e104aa7c', NULL, 'build-firm-card', 'f98ce64d-7b49-42e9-b8fe-791067365423', '2026-04-12 11:38:35.723523+00'),
  ('708819c3-9772-4c06-ad13-f0e9ab50deca', NULL, 'build-firm-card', '05b91829-8624-47d5-bd9d-9bff2b439ee7', '2026-04-12 11:39:04.303108+00'),
  ('35fab990-6dd4-40f7-8b4a-23eca3992f5c', NULL, 'build-firm-card', '375a756e-e23d-420e-85ea-31fbfec9c1c2', '2026-04-12 11:39:35.938159+00'),
  ('877eed52-fa01-4c03-a76a-9a979e123f90', NULL, 'build-firm-card', '60fb70a7-2f42-456b-8799-8e479ce9c1cd', '2026-04-12 11:40:29.556785+00'),
  ('66ed68f5-fdfd-4d1d-84b1-4dc2a2e9e016', NULL, 'build-firm-card', '4066a70a-40f7-45f1-b34a-6eede68f0a6c', '2026-04-12 11:40:58.597467+00'),
  ('116f6529-0e62-45bb-885b-d0d1b29fe82e', NULL, 'build-firm-card', '19d341bb-ccf5-419b-b703-671b3161d391', '2026-04-12 11:41:18.811964+00'),
  ('19649eff-6cd3-4a1c-bca3-4d630eee02d3', NULL, 'build-firm-card', '9a7259ab-ac08-48b2-9145-a4aea6b08b13', '2026-04-12 11:41:51.611537+00'),
  ('849b28ed-33ce-490a-9666-f6470add2d79', NULL, 'build-firm-card', 'f43fcab1-c9dc-457c-9514-f022c6931091', '2026-04-12 11:42:22.49946+00'),
  ('80d02a56-36ef-4a48-b8d3-197759cdea5f', NULL, 'build-firm-card', 'ebd34010-6e21-4ef5-9001-3ea66a05569c', '2026-04-12 11:43:02.0864+00'),
  ('27e74d1c-b19f-466f-8db8-9c6c7c76587e', NULL, 'build-firm-card', 'e2bc7cd4-eac5-46ef-9cf6-f253df379340', '2026-04-12 12:30:08.758397+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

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

-- Table: public.api_logs; rows 1-75 of 619
BEGIN;

INSERT INTO public.api_logs (id, user_id, action, firm_id, created_at) VALUES
  ('5fc00038-dc0e-4e34-a828-b7c99b7ae339', NULL, 'build-firm-card', 'fadc6316-0505-44bf-863f-651f4cb5061b', '2026-04-11 22:54:55.345448+00'),
  ('b21fd402-b2aa-4293-a915-df6ee9fca754', NULL, 'build-firm-card', 'cd0c88b6-e23b-4f67-b721-1beb215df8ab', '2026-04-11 22:54:58.662733+00'),
  ('54cad380-d244-4fa0-9a41-6a1983443993', NULL, 'build-firm-card', '4a28be47-b460-41c9-ae35-e5e88695d7b7', '2026-04-11 22:55:07.572413+00'),
  ('704241a1-3e06-465a-a410-e3d88fea2e3d', NULL, 'build-firm-card', 'b79f616d-d9ca-499c-a41b-eec0ef1a6a05', '2026-04-11 22:55:11.065636+00'),
  ('533c49e6-e89c-4575-9f30-e0d220630893', NULL, 'build-firm-card', '4fd9894c-bfcb-4952-a5aa-0811026469eb', '2026-04-11 22:55:14.91475+00'),
  ('940c5625-e07f-47ab-a1c7-77fe66994b21', NULL, 'build-firm-card', '15fa3aab-2fec-4c66-80e2-9ae8c2b81222', '2026-04-11 22:55:18.511099+00'),
  ('4d26b312-e0d1-4aac-bb57-8e66c4341175', NULL, 'build-firm-card', '3fbafe48-dc91-496f-aedf-5d1fceedf587', '2026-04-11 22:55:22.035059+00'),
  ('177c9361-7d47-42e5-ae09-914315e38f75', NULL, 'build-firm-card', 'c9173f81-a3c3-47c7-82d0-ad63a0f13630', '2026-04-11 22:55:25.550372+00'),
  ('ecb0b875-98eb-4d92-9f77-9bc0ae649149', NULL, 'build-firm-card', '9ef69ff5-3c6a-4975-9c4e-39d4ced238dd', '2026-04-11 22:55:29.026148+00'),
  ('43052adf-0900-40c6-86d0-b991dac8c4cf', NULL, 'build-firm-card', 'e118436b-c78b-4316-b357-c176a4900cd3', '2026-04-11 22:55:32.323387+00'),
  ('8efd3ccf-c131-4052-bab4-651021932586', NULL, 'build-firm-card', '9166063c-f1bf-43a1-9710-2c052d4de4a2', '2026-04-11 22:55:36.332563+00'),
  ('53661d23-0f14-473b-a82a-d0a3f9255593', NULL, 'build-firm-card', '1327af71-08fe-4f77-b92c-ed119e5dc131', '2026-04-11 22:55:39.836121+00'),
  ('8af93ea4-a1cd-4aa2-b4a9-03b14ee9b51a', NULL, 'build-firm-card', 'b3be55cb-ed28-47e0-84b8-a0c3f9607230', '2026-04-11 22:55:43.717068+00'),
  ('46899d19-0081-4330-af85-7fff2576b3b6', NULL, 'build-firm-card', '105b1b7f-c2b6-4276-b1e1-38111e101af4', '2026-04-11 22:55:46.951553+00'),
  ('fe1f46f0-0142-4feb-a79a-f892fbaf0265', NULL, 'build-firm-card', '370ea714-5f21-4637-afdb-fb53aba20c8a', '2026-04-11 22:55:50.580605+00'),
  ('6cd66e37-e76a-4a80-9c64-38ef6ae32f8f', NULL, 'build-firm-card', 'accf8662-0bc5-4c0a-84ad-9109057a1a3d', '2026-04-11 22:55:54.320693+00'),
  ('25230b71-26d4-4d5d-aa17-518eb9511b85', NULL, 'build-firm-card', '6c2e7d94-201f-486e-ac64-edddc2f60527', '2026-04-11 22:55:57.811994+00'),
  ('357c238c-6d3b-4b91-bf3a-4873d8b5034e', NULL, 'build-firm-card', '6dfb5c97-3ab4-4776-8682-ec5a6b7669c9', '2026-04-11 22:56:01.528484+00'),
  ('310c1551-c2e1-445a-b8da-6f247e2a0fc3', NULL, 'build-firm-card', 'a5020c6a-3613-4a5c-a19e-d5fa4ce80a35', '2026-04-11 22:56:05.070889+00'),
  ('578b3523-9d1e-443d-92c4-9978df12b687', NULL, 'build-firm-card', 'b918173f-2939-4294-9d71-97f1133932f7', '2026-04-11 22:56:08.467533+00'),
  ('304b0c67-1c64-4d23-984b-63f912a16ad9', NULL, 'build-firm-card', '5c71c69a-f673-4009-b8ad-72bf1e83b71c', '2026-04-11 22:56:11.694638+00'),
  ('d3a4c5a1-70b9-40bd-90b3-fcc2067b721c', NULL, 'build-firm-card', 'ff13b798-c540-4321-81c4-495db7f3f868', '2026-04-11 22:56:15.403098+00'),
  ('dc3d7875-9d95-4d06-af1f-7614ad79827c', NULL, 'build-firm-card', '74660e24-bd96-46d2-a079-2d1d68dbd82b', '2026-04-11 22:56:18.962089+00'),
  ('f9cfbf8e-ef06-40a6-979d-96606057ce9e', NULL, 'build-firm-card', 'ed07e6c3-d554-4c10-8249-114c3e812dc7', '2026-04-11 22:56:22.394649+00'),
  ('876804a9-76e8-45f6-9ef7-ed9a2fd81bdc', NULL, 'build-firm-card', '3dcc6f1a-0445-4423-87f7-171ad455990b', '2026-04-11 22:56:25.895476+00'),
  ('634559cb-b599-4db4-9b17-32a4e2287f00', NULL, 'build-firm-card', '03282e4b-5a3c-4cbd-ba94-a4fbf40ec974', '2026-04-11 22:56:28.971664+00'),
  ('5e69c625-9fe1-45f5-8e6c-f60177552ab2', NULL, 'build-firm-card', '84d0e73a-4a7b-41ec-ba57-e21c26f9711e', '2026-04-11 22:56:32.305874+00'),
  ('92dafff2-ae81-45fb-9ebe-e0cff8bf3fa4', NULL, 'build-firm-card', '050d640f-6c9d-4a24-bead-664901a7d094', '2026-04-11 22:56:35.767782+00'),
  ('aef4fb02-49fd-4439-bb77-86772afb7667', NULL, 'build-firm-card', 'a8ca2eb6-2a0d-42b2-b2a8-18f83f4c838c', '2026-04-11 22:56:39.403267+00'),
  ('e2f3e009-4039-4634-bd8e-e8710975f1ef', NULL, 'build-firm-card', 'cd9f4aaa-1172-4a12-be5b-a192d6fa6848', '2026-04-11 22:56:42.523311+00'),
  ('0bce010a-9964-4413-b47a-193aa7ff657e', NULL, 'build-firm-card', 'f153ee8f-81fe-46ae-bc88-5ff61442c7f9', '2026-04-11 22:56:46.185121+00'),
  ('a440dd95-d2d6-43ae-a29f-41d6df3bf189', NULL, 'build-firm-card', '1037aca9-7097-464c-9d5e-44b0be6e4cac', '2026-04-11 22:56:49.36846+00'),
  ('bad4b92a-3161-412e-ab2a-019a94a0888e', NULL, 'build-firm-card', '3deddce7-d4d8-4fea-b80e-ddf59c4efb3d', '2026-04-11 22:56:53.011128+00'),
  ('00d1d1fa-95fa-48d2-81c4-9ed8bf14c4e9', NULL, 'build-firm-card', 'ea6f3387-005f-481a-aba9-32505b371ace', '2026-04-11 22:56:56.351558+00'),
  ('da84a786-d00a-4f32-90dd-658b741dd60a', NULL, 'build-firm-card', '49ac3f2b-a4fc-49eb-bf3c-d9cd389483b6', '2026-04-11 22:56:59.632585+00'),
  ('ed0d3897-ac53-4cba-9211-6c2bed982bfc', NULL, 'build-firm-card', '44a90d0e-991f-457c-be7b-2e22bdc9f7fc', '2026-04-11 22:57:02.567165+00'),
  ('9bbc2860-f756-4ca4-9541-c564bc3ce922', NULL, 'build-firm-card', 'b0298247-965a-4191-81d4-4e5438b2c8dd', '2026-04-11 22:57:05.992182+00'),
  ('2321331c-b134-46dc-af92-e2c712d9774f', NULL, 'build-firm-card', 'ca4d1f9b-deb9-42d4-a90e-f30ab57efd7a', '2026-04-11 22:57:09.602764+00'),
  ('e5bb4c73-ebdd-412a-b0ef-9adfe2ef5c75', NULL, 'build-firm-card', '8413bbe7-7705-468a-a7d8-bcc9c9ff1abd', '2026-04-11 22:57:13.715846+00'),
  ('dc7be3c7-2a87-47ea-9990-a8d79f3fa620', NULL, 'build-firm-card', 'c19e8c4e-c0f1-41d4-9a60-1adf72647637', '2026-04-11 22:57:16.742722+00'),
  ('9a56c73e-5543-44b0-b0a2-0b25bc32cf1c', NULL, 'build-firm-card', '502ee5d4-a88d-481a-837e-6e482bb7a050', '2026-04-11 22:57:20.133299+00'),
  ('ccafd9e6-ecd7-44f7-806f-32608b9c2713', NULL, 'build-firm-card', 'ff359036-3cf6-40b6-b4e6-43a70f4e41ae', '2026-04-11 22:57:23.361237+00'),
  ('a7c5748d-a84c-48c1-9c5f-e2a8632afeae', NULL, 'build-firm-card', '3304767a-5fe8-4fde-b3d5-c9db62d19e4c', '2026-04-11 22:57:27.088424+00'),
  ('911a6cb0-60f2-4999-8392-f95ce7733b00', NULL, 'build-firm-card', 'de0e3d34-fc38-4af1-bbe4-9cdbfda287ea', '2026-04-11 22:57:30.303177+00'),
  ('718f48c6-4a31-476e-8723-7683395feec9', NULL, 'build-firm-card', '1ade65df-7071-4c2f-9218-8eecf1822217', '2026-04-11 22:57:34.140117+00'),
  ('bb6d9709-1bde-473e-aeac-84fbec8f0abf', NULL, 'build-firm-card', 'b22a1de9-4e4d-46ca-b3cf-e9b1db61827c', '2026-04-11 22:57:37.671441+00'),
  ('4a5b0e3d-ee45-4bb4-9b2d-5c19f4083f98', NULL, 'build-firm-card', 'b350a28d-af1f-4548-8b97-29ec1eec5da1', '2026-04-11 22:57:40.920663+00'),
  ('90e7e91a-8b27-4f98-9632-4d9c77a3f426', NULL, 'build-firm-card', 'bfcdd677-0115-47dd-aed1-347c1a711080', '2026-04-11 22:57:44.578005+00'),
  ('0f6de8b8-fbad-4552-9f55-8e53f3bb53ce', NULL, 'build-firm-card', 'e62e71ff-d7cd-40c7-9830-e455ae8c854a', '2026-04-11 22:57:47.945271+00'),
  ('1398e706-e722-4fcd-9483-a2602c77610e', NULL, 'build-firm-card', 'ebb06ab8-917d-460e-af12-ccf0d890cc1a', '2026-04-11 22:57:52.070203+00'),
  ('6e719a3c-e5af-436e-b737-52169777b9b8', NULL, 'build-firm-card', '65b753ab-4dfd-4878-ae73-c39c14cfb6d0', '2026-04-11 22:58:22.271821+00'),
  ('f3127794-2b93-41c3-9fb0-e2862730682a', NULL, 'build-firm-card', 'dfef3c06-70cf-4d38-99b0-e337f4a25203', '2026-04-11 22:58:26.537994+00'),
  ('88794337-5477-4ac0-b616-d4dd45e7d8f1', NULL, 'build-firm-card', '303799b6-09ff-4ffa-a3d2-689e5c275f0c', '2026-04-11 22:58:30.815703+00'),
  ('e77ce168-4707-43f7-bec1-60cb1bb9c16f', NULL, 'build-firm-card', '0384c469-faa6-4d72-9a82-f7c704b4ca86', '2026-04-11 22:58:34.325545+00'),
  ('bd7343b1-6d48-4bd9-a07c-d7db07d12b80', NULL, 'build-firm-card', '25713952-7d6e-43e9-8069-c29e6958f906', '2026-04-11 22:58:37.667675+00'),
  ('9324f5f0-6cae-4423-9677-92aefdfd4659', NULL, 'build-firm-card', 'd1658c8b-ca61-4e7b-a30f-22459d0ee215', '2026-04-11 22:58:40.82779+00'),
  ('6d6b9c92-0c1a-4b4e-a565-7fd6146019b6', NULL, 'build-firm-card', 'a1b250e8-ebf5-4ecf-ac27-8909db6f8816', '2026-04-11 22:58:44.243347+00'),
  ('4904c9fb-a177-4a54-94dc-7b0312888a2a', NULL, 'build-firm-card', 'e12ba989-1249-4fcf-8c12-44e791d0864f', '2026-04-11 22:58:47.27791+00'),
  ('c4ec5c54-3563-4f63-81dd-af4dde1649b0', NULL, 'build-firm-card', 'cf88ad00-47a7-4e74-b6e6-100a22fb44de', '2026-04-11 22:58:50.490199+00'),
  ('df625870-7db8-4d67-b5b3-c99086b8155c', NULL, 'build-firm-card', 'f4ce87fd-be92-4ba0-87e3-7c93c3453b09', '2026-04-11 22:58:54.484473+00'),
  ('92b024a1-1e4d-400e-8d08-59fbca5b054d', NULL, 'build-firm-card', 'db52fd4c-3949-4049-bfbb-82ec77d5513d', '2026-04-11 22:58:57.882182+00'),
  ('a3439ed9-f822-4f87-a168-fca4715dc28b', NULL, 'build-firm-card', '40900910-d0f0-4867-b19d-19224dadb397', '2026-04-11 22:59:01.56999+00'),
  ('b4e99ee6-e8ff-4e9c-8724-9d943d1bc228', NULL, 'build-firm-card', 'd4101e21-becd-4ff4-af89-d7198f7ffb00', '2026-04-11 22:59:05.083576+00'),
  ('13bbc925-0e7c-48e8-ab73-9ae8940f8b07', NULL, 'build-firm-card', '0a712cf9-4ab8-44fe-a7c8-1eb091f85475', '2026-04-11 22:59:09.650995+00'),
  ('e754a49a-c48f-486f-8448-785f9df60335', NULL, 'build-firm-card', '16c3355e-a901-474d-833f-b18419ad8505', '2026-04-11 22:59:14.931226+00'),
  ('6a3acc90-c20f-4e31-8b16-637305ac474d', NULL, 'build-firm-card', '591f8ccd-c473-462b-8311-85da181bf815', '2026-04-11 22:59:20.626999+00'),
  ('64750c37-5d2c-48a5-8644-6dc4e6fe8042', NULL, 'build-firm-card', '6fe8a6e4-406d-488b-ad6c-5198eb646ba7', '2026-04-11 22:59:26.413979+00'),
  ('e80b352e-b2db-4dc6-ae91-7aa27bdcab24', NULL, 'build-firm-card', '6ee858fe-f5a2-4f41-8ae5-264d0f5ac62a', '2026-04-11 22:59:32.173137+00'),
  ('16e4d87f-e26d-4ce2-8e8b-239bd315c05a', NULL, 'build-firm-card', '1bd67eab-a661-4e12-9e5e-3c31735e314c', '2026-04-11 22:59:37.694795+00'),
  ('d1371994-ff11-49f3-bf73-17e31dee7854', NULL, 'build-firm-card', '1b3b1ce2-9d12-4688-a1ad-57f86c77e657', '2026-04-11 22:59:43.134299+00'),
  ('9b418044-686c-4c2b-ae0a-c7085354ed42', NULL, 'build-firm-card', '57d3fd25-19b2-43b0-97ce-60c89e9dca5f', '2026-04-11 22:59:48.873208+00'),
  ('2322bda4-55d8-4360-86ba-5b943a833a83', NULL, 'build-firm-card', 'e501484b-89e3-4e6a-993e-3629cc06b577', '2026-04-11 22:59:54.817341+00'),
  ('9bb12e2e-a6c1-4643-84f6-4c9f5fd87420', NULL, 'build-firm-card', '1d2fd74c-d463-48a1-87a5-aec22460a6c3', '2026-04-11 23:00:00.484545+00'),
  ('a4e8bfa6-c786-47d9-8097-6d69c275572a', NULL, 'build-firm-card', '96bf6947-44d2-4b4a-8b00-d3eaf2545eab', '2026-04-11 23:00:05.965412+00'),
  ('0f63fac8-e678-4224-89a9-3854f13e5db3', NULL, 'build-firm-card', '93c8edab-c8ea-4d9f-94ae-396f2efd0420', '2026-04-11 23:00:11.541853+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

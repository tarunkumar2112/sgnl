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

-- Table: public.api_logs; rows 526-600 of 619
BEGIN;

INSERT INTO public.api_logs (id, user_id, action, firm_id, created_at) VALUES
  ('2bd890f9-348c-439f-969f-2e914102089b', NULL, 'build-firm-card', 'a2513e2e-e4b2-48a8-b2fc-39ac65191118', '2026-04-18 16:34:15.349797+00'),
  ('e732514f-b5dc-4f64-b7cb-c7adaff1ddda', NULL, 'build-firm-card', 'bc7989a7-47c0-4df7-b63c-2be1116bbd7b', '2026-04-18 16:34:25.555297+00'),
  ('e8674fe8-6dc8-4404-afed-2f301524ca4d', NULL, 'build-firm-card', 'cb00ee77-beb5-4b51-b3df-57a784950998', '2026-04-18 16:34:35.892658+00'),
  ('f6dd30ee-ad1b-4493-8ce4-1ac2ab8208cd', NULL, 'build-firm-card', 'ef3b8d5a-33ab-4e2f-b1d4-9b60056044a9', '2026-04-18 16:34:45.805139+00'),
  ('644b8200-6415-4e87-8257-035db7db77b9', NULL, 'build-firm-card', 'c131aca9-fd81-419d-a32f-52abb85db925', '2026-04-18 16:35:22.88427+00'),
  ('6b7be777-753c-4345-9679-280e8b851ecb', NULL, 'build-firm-card', 'f7f3968b-b16c-41a1-9ac2-039f6d0e5051', '2026-04-18 16:35:33.260844+00'),
  ('032997ec-5a95-4c57-be8e-0650aee651a8', NULL, 'build-firm-card', '9667afe4-9e10-43cc-b904-d68ec8d6eaec', '2026-04-18 16:35:43.252791+00'),
  ('f573ad33-e320-4d5f-94dc-5dd430360b4a', NULL, 'build-firm-card', '5c9597ca-05ec-4bdd-9b6b-5a88958cdb06', '2026-04-18 16:35:53.102807+00'),
  ('f0f23f42-ce07-4df8-9b2a-4b4af1942ca0', NULL, 'build-firm-card', '2abd9fed-b121-4d26-8d7b-a50511b398db', '2026-04-18 16:36:08.569755+00'),
  ('c759cd39-a47b-4227-aaa4-2816f3359462', NULL, 'build-firm-card', '2b0ba4df-c1f3-4fa2-a695-7a1f3911e249', '2026-04-18 16:36:22.466353+00'),
  ('8359f839-9186-4062-b06e-46c257ef80d9', NULL, 'build-firm-card', 'de932d9b-34ed-4a73-ae17-5e801a869bc0', '2026-04-18 16:36:35.501134+00'),
  ('87009b08-9e27-41ad-b2cc-82d108796b18', NULL, 'build-firm-card', '3e294dde-6876-46dd-95c7-4c1261e8af74', '2026-04-18 16:36:44.081919+00'),
  ('2a18fb45-caa7-4096-a70c-31aa43244950', NULL, 'build-firm-card', 'fcdeaf81-24b9-49c6-a975-e6cccbb2bc7e', '2026-04-18 16:36:52.828643+00'),
  ('683c00bd-e23d-4ac7-8e0c-49972f33db01', NULL, 'build-firm-card', '48f2592b-81d2-40a3-af38-9f386f8953fe', '2026-04-18 16:37:05.613131+00'),
  ('d524bebe-4ef1-4175-9423-2ec94f8912d7', NULL, 'build-firm-card', '8ec8cd40-2b60-4167-8348-7a23825eb2db', '2026-04-18 16:37:13.892622+00'),
  ('0d3d90a8-6969-4853-ab3b-5b3737fd1c42', NULL, 'build-firm-card', '91ff6ef9-7116-4e1c-bf41-f662c7c66828', '2026-04-18 16:37:26.068062+00'),
  ('fdca3b1a-971c-4553-9d79-38288575cd96', NULL, 'build-firm-card', '423b1a2e-19ab-47a3-99a9-2b81a8433ca8', '2026-04-18 16:37:39.310981+00'),
  ('77c2fb5e-6d12-47f5-8581-d786bc13bc81', NULL, 'build-firm-card', 'f48de662-e9d7-478f-bf5d-cd54f65edd54', '2026-04-18 16:37:54.041834+00'),
  ('35bbd4aa-c4e1-49e2-aafe-3dede39bda59', NULL, 'build-firm-card', '71d4f6e7-31d6-4d22-8d84-228300f2e740', '2026-04-18 16:38:04.095066+00'),
  ('32a689f7-1935-47eb-a2e5-29744ca42f70', NULL, 'build-firm-card', '4f2734af-2573-481c-859a-1e3fcf869a03', '2026-04-18 16:38:12.999778+00'),
  ('1b472fd6-e44c-415e-9ac0-5edcaf90144f', NULL, 'build-firm-card', 'da3813b6-a4bc-4c6a-8e45-6e7ce3634f88', '2026-04-18 16:38:23.236293+00'),
  ('e530f538-d977-413b-994f-9433381fe640', NULL, 'build-firm-card', '413c45f7-6093-4f9d-b0a5-f03f8d0fab32', '2026-04-18 16:38:34.994682+00'),
  ('af2b1f88-43af-44cc-9e97-223eb9ac1793', NULL, 'build-firm-card', '04411d0a-c6ad-4a0a-9e4c-b570a156ddb5', '2026-04-18 16:38:45.55763+00'),
  ('e533d344-913d-4ac8-a2ba-395a9a93a267', NULL, 'build-firm-card', 'ade5b142-1160-4248-8f0d-6e04c65b850b', '2026-04-18 16:38:59.096289+00'),
  ('0ea681c6-c538-4d15-ae53-2816b101b1ed', NULL, 'build-firm-card', 'd34da336-937e-49f6-89fc-2956aaac820e', '2026-04-18 16:39:10.659713+00'),
  ('5bf25342-131f-46ae-8411-c1fb00160aea', NULL, 'build-firm-card', 'cd487a1d-0ea9-4dc0-8d3e-ddd10c977608', '2026-04-18 16:39:21.331037+00'),
  ('1a9b489a-b4c7-4ff5-af1a-7df61794bd6d', NULL, 'build-firm-card', 'e7a3fa70-4a67-45df-9d49-37a5c0c4d11b', '2026-04-18 16:39:32.276861+00'),
  ('7fac0722-b639-4f0f-b5c1-a72681f28b67', NULL, 'build-firm-card', 'b0ea351b-8a31-4f2b-a37f-4b8d7a770963', '2026-04-18 16:39:47.620119+00'),
  ('9e62abd0-76d4-479d-8b83-f343ec7f954e', NULL, 'build-firm-card', 'dc162b80-46b5-4eea-9027-7644a702ca06', '2026-04-18 16:39:56.682971+00'),
  ('b02b4dc2-4b45-4a5d-a0ae-9e18e1bd4b0d', NULL, 'build-firm-card', '0d7de6a8-c269-416b-8399-3df726c1915d', '2026-04-18 16:40:11.22992+00'),
  ('03e584b4-f30a-40e8-9fcf-c5301d800908', NULL, 'build-firm-card', '24a14f6c-fba3-4303-b431-1163627834c1', '2026-04-18 16:40:23.807036+00'),
  ('5f1456cf-79a0-4f3d-8bda-3e28df39946f', NULL, 'build-firm-card', '5523ef0c-0f5f-49e1-a2e2-d68667f73873', '2026-04-18 16:40:33.706163+00'),
  ('fa1cd8ab-931c-4abb-abc1-6d8bdb38d127', NULL, 'build-firm-card', '4d2c2507-95de-4388-aa07-c313a50a79f5', '2026-04-18 16:40:44.516524+00'),
  ('a0b0ff57-e104-4ee1-839d-c98aac290b49', NULL, 'build-firm-card', '3f13a831-f80e-47dc-af83-913de9f0316c', '2026-04-18 16:40:54.816566+00'),
  ('654d8429-7a81-4fc8-adb9-3bcfca45d945', NULL, 'build-firm-card', '9b2ee90c-d61a-471e-a5d4-6529a731a8da', '2026-04-18 16:41:05.195094+00'),
  ('2378816d-84bc-40c4-bfb5-6216e41146b3', NULL, 'build-firm-card', '6e5cd729-be68-4b97-9233-d081b5b74902', '2026-04-18 16:41:13.340529+00'),
  ('7b2cd17c-264b-4174-b38d-0ea47be49105', NULL, 'build-firm-card', '07f5b2ab-1e97-44f8-93e8-ddc6b98a438e', '2026-04-18 16:41:24.227491+00'),
  ('d4586460-bdd6-4db9-bd76-0ea2969d6999', NULL, 'build-firm-card', '917cb121-767e-4d93-a9a5-da9f51e73421', '2026-04-18 16:41:59.820743+00'),
  ('352167c8-3f97-429d-9747-a777288ba2ee', NULL, 'build-firm-card', 'c9931f79-cf6a-4d9a-8506-ed41a874e3b1', '2026-04-18 16:42:11.288762+00'),
  ('d119d69d-fcc2-4616-b0d5-e5fc3599cd66', NULL, 'build-firm-card', '7c50b8b7-a0cb-4d7d-9337-92498069c53b', '2026-04-18 16:42:22.692381+00'),
  ('4f1f118a-1851-421e-8fb7-49e092ede0f3', NULL, 'build-firm-card', '39231ccc-d481-4c9b-b954-6fc985ba6efb', '2026-04-18 16:42:33.036336+00'),
  ('9865168e-be3d-4dae-b660-ffbb19c6569e', NULL, 'build-firm-card', 'fcd7f7d2-95eb-45b3-8385-e9c295398e3d', '2026-04-18 16:42:45.388024+00'),
  ('5ad0cb7e-33ab-49d8-9532-d9f3a5a8382c', NULL, 'build-firm-card', 'f5ba2106-a436-4ac2-a621-bbdb6040ed18', '2026-04-18 16:42:55.31355+00'),
  ('c92836a3-74c3-4507-8c95-401a593349b6', NULL, 'build-firm-card', '156f88a9-a6ce-4b09-bf2e-8780fd780ff0', '2026-04-20 12:47:36.838487+00'),
  ('684ee9b2-6161-471d-b55c-ce64ae7c0e9c', NULL, 'build-firm-card', 'd12a11b9-250a-4379-bbe9-e2da824f158c', '2026-04-20 12:47:45.618811+00'),
  ('4aa582ae-de7a-4592-831b-c70d0784a0be', NULL, 'build-firm-card', '6358b759-d007-400a-a482-db8dc1e62d82', '2026-04-20 12:47:53.7873+00'),
  ('da0abdd4-b57b-4541-93b3-743d54b35b73', NULL, 'build-firm-card', '16e54804-b512-442b-b419-8aca0356afff', '2026-04-20 12:48:01.254281+00'),
  ('2a8cc26b-19c4-4826-baa7-adf4b5fe19b8', NULL, 'build-firm-card', '45504036-a220-43cd-9d86-1dfd2e659a31', '2026-04-20 12:48:09.453534+00'),
  ('edad9aaa-a65d-43ce-b886-5288551fcbc8', NULL, 'build-firm-card', '71f0186c-be75-4e8f-b395-11483ebe2e71', '2026-04-20 12:48:17.020833+00'),
  ('8734247d-db15-4614-aa4d-cb2a6b2c5116', NULL, 'build-firm-card', '6750a048-8a52-42f4-9d5b-d2c28c2bfba4', '2026-04-20 12:48:25.208358+00'),
  ('8195826c-3080-4e58-afc2-d1b212ef401f', NULL, 'build-firm-card', '28513193-0b5e-473f-bf26-26743bc34d3d', '2026-04-20 12:48:36.411691+00'),
  ('55013b19-a4f1-4886-bf59-07d111cbe765', NULL, 'build-firm-card', 'c0ec5570-cf7a-48fd-8091-09e4c8b5a96a', '2026-04-20 12:48:50.272443+00'),
  ('8f0e9ca3-f777-4996-85cf-68454807e764', NULL, 'build-firm-card', '608dd885-b5af-459a-b7ac-0887735bd075', '2026-04-20 12:48:58.96094+00'),
  ('bd2caed8-9c09-4b04-82a8-5a2b6e9fba94', NULL, 'build-firm-card', 'cda846d3-a4fc-47c5-a5fb-cee7014631ab', '2026-04-20 12:49:08.159965+00'),
  ('5538d475-910a-4c26-9253-10ded7699ba6', NULL, 'build-firm-card', '65b8c39b-ba68-44a6-a0a1-b0301304a997', '2026-04-20 12:49:18.581911+00'),
  ('a71442a8-f011-4974-9df3-be0fe00a2144', NULL, 'build-firm-card', 'fc41f3c3-ad38-4b0f-8461-418504008ee1', '2026-04-20 12:49:43.674701+00'),
  ('ed4784b0-0a8e-485e-b000-17ac02fe5a22', NULL, 'build-firm-card', 'f62376f9-7506-4e27-855f-c205dee27cae', '2026-04-20 12:49:53.618535+00'),
  ('d6c1b62a-12b3-4870-859c-1bed1d223ebb', NULL, 'build-firm-card', '479346de-3459-4cc3-81f8-287784a44db8', '2026-04-20 12:50:02.173152+00'),
  ('965bcd7f-fe37-48b6-8c46-821479e30d70', NULL, 'build-firm-card', 'c24b2e9c-ef45-43b2-900b-f70d88925ebe', '2026-04-20 12:50:13.407153+00'),
  ('abe12e1f-58e1-49cc-a720-aeed07272f49', NULL, 'build-firm-card', '39a02a4e-aa1b-4574-8f21-d209a06eb9e7', '2026-04-20 12:50:19.910914+00'),
  ('b5efd0a8-9a34-4e20-a14b-a72c38f239fa', NULL, 'build-firm-card', 'dd0cc5da-dce6-411b-954f-ba2bbb9aba0c', '2026-04-20 12:50:31.19445+00'),
  ('71f5c5e7-07f0-4b92-bd26-7ca75cf96a3f', NULL, 'build-firm-card', '5c50c1a3-a825-421d-a2a9-e405b407efcd', '2026-04-20 12:50:39.823057+00'),
  ('5c72a2cc-28eb-490f-8df2-3ea6f178822b', NULL, 'build-firm-card', '7f78d394-389f-4fde-899c-d1c7c2936667', '2026-04-20 12:51:21.325887+00'),
  ('f1ff46d3-3744-4dfb-a10c-7b8dedf00b1f', NULL, 'build-firm-card', '0b4bc9f5-0658-4bfd-a852-9563cf950e0a', '2026-04-20 12:50:53.145637+00'),
  ('df267ede-de5b-46c7-a4e8-575149d1b924', NULL, 'build-firm-card', '0176227c-40ed-4264-8416-3aa82ece2d03', '2026-04-20 12:52:19.079624+00'),
  ('5841f3be-e77e-4418-b75e-b63bfad9507b', NULL, 'build-firm-card', 'b83a53e4-9b87-4b2b-8e61-75b5729633f9', '2026-04-20 12:52:28.985602+00'),
  ('e45877c7-5e5e-4f4e-b0cf-5bd24b0c2d83', NULL, 'build-firm-card', '1f2a518e-4996-4e77-99cb-0cd60e9ae7b4', '2026-04-20 12:51:02.10673+00'),
  ('89241a37-d8d3-426c-b03f-963117ebdbe5', NULL, 'build-firm-card', '24cfe8c5-bc48-47cf-9e83-f93bd341b208', '2026-04-20 12:52:38.836374+00'),
  ('f557552f-a565-4eeb-99b7-76f44b2329c0', NULL, 'build-firm-card', 'cbe2176d-1e2f-4297-a85f-744b164128cf', '2026-04-20 12:51:10.898612+00'),
  ('717f63f5-59c1-4056-a834-8545e1a7c6e8', NULL, 'build-firm-card', 'd6276eb4-7fec-443b-bcaa-55554d4c1227', '2026-04-20 12:51:49.738105+00'),
  ('7213762b-17ed-4521-b46a-c216872fc278', NULL, 'build-firm-card', 'ce00cff7-0d41-4219-a83e-28dfba04ba15', '2026-04-20 12:51:38.705066+00'),
  ('c1355cbe-8bed-4d4a-8b3f-97d0bd7756b3', NULL, 'build-firm-card', '04a4c3d0-c084-4ad7-8133-f260203883da', '2026-04-20 12:52:04.658793+00'),
  ('b9e4ed3f-d470-4c2f-9398-7fb8cde24159', NULL, 'build-firm-card', 'aeccdb9e-27ef-4912-a2f0-88f90ad319c2', '2026-04-20 12:52:46.722549+00'),
  ('142da29e-295a-4e43-a699-ec2996c1a4d7', NULL, 'build-firm-card', 'c44565e7-13b6-455f-8a73-d7a2b1a0a93f', '2026-04-20 12:53:22.026213+00'),
  ('484a95a2-d7dd-420b-8fb6-0b09f81d2bda', NULL, 'build-firm-card', '150c09d3-1613-417b-ab41-97799b4e6821', '2026-04-20 12:53:53.560367+00')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

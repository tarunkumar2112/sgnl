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

-- Table: public.fund_update_deliveries; rows 1-9 of 9
BEGIN;

INSERT INTO public.fund_update_deliveries (id, fund_report_id, recipient_name, recipient_email, note, generated_intro, status, email_status, resend_message_id, created_by, created_at, opened_at, clicked_at, bounced_at, open_count, click_count) VALUES
  ('eee631bc-7707-46dc-a1ff-c421b425edf9', NULL, 'Sean Westley', 'sean.westley@gmail.com', NULL, 'STRATEGY_DESCRIPTION:
As the team at KPC Private Funds continues to expand client access to institutional-quality private markets, this document provides an updated overview of our evergreen strategies focused on private credit, real estate, and consistent income generation. It details how these portfolios are structured to bridge the gap between traditional asset classes and private markets while maintaining the operational simplicity required for independent RIA practices.

FUND_HIGHLIGHTS:
• Institutional-quality exposure to private credit and real estate through evergreen structures designed to minimize the friction of capital calls.
• Enhanced liquidity features compared to traditional private equity, providing for periodic redemption windows to better align with advisor model management.
• Streamlined back-office integration featuring simplified tax reporting via a single K-1 and seamless reporting through major custodians including Schwab, Fidelity, and Pershing.', 'sent', NULL, NULL, NULL, '2026-06-14 23:07:57.580963+00', NULL, NULL, NULL, '0', '0'),
  ('6d0dbff2-2e49-4b71-ab0c-960597c52177', NULL, 'Jordan Mills', 'jordan.mills@demo-aspen.test', '[DEMO] Intro email', NULL, 'sent', 'opened', NULL, 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-13 15:53:55.313656+00', NULL, NULL, '2', '0'),
  ('d3ef5c12-a187-4768-a57d-f1e5b331599d', NULL, 'Priya Shah', 'priya.shah@demo-aspiriant.test', '[DEMO] Follow up', NULL, 'sent', 'clicked', NULL, 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-14 15:53:55.313656+00', '2026-06-14 15:53:55.313656+00', NULL, '3', '1'),
  ('e92e0af6-152a-432b-ba97-fc2d9a645e6d', NULL, 'Alexis Romero', 'alexis.romero@demo-marshall.test', '[DEMO] Materials', NULL, 'sent', 'clicked', NULL, 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-12 15:53:55.313656+00', '2026-06-13 15:53:55.313656+00', NULL, '4', '2'),
  ('8229d37d-6b42-4d56-aeb4-ad178555e60a', NULL, 'Marcus Chen', 'marcus.chen@demo-intellectus.test', '[DEMO] Deck shared', NULL, 'sent', 'opened', NULL, 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-15 11:53:55.313656+00', NULL, NULL, '1', '0'),
  ('58c80d1a-09bc-4bdb-8b6c-3d7fa15be972', NULL, 'Hannah Brooks', 'hannah.brooks@demo-atlantic.test', '[DEMO] Recap', NULL, 'sent', 'opened', NULL, 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-10 15:53:55.313656+00', NULL, NULL, '2', '0'),
  ('699b87ec-ef1c-450e-9d28-2177e0e5d651', NULL, 'Ravi Patel', 'ravi.patel@demo-luesink.test', '[DEMO] Diligence pack', NULL, 'sent', 'clicked', NULL, 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-09 15:53:55.313656+00', '2026-06-10 15:53:55.313656+00', NULL, '5', '3'),
  ('2ea32d3e-c449-49af-87c0-033b743cf721', NULL, 'Sophia Nguyen', 'sophia.nguyen@demo-standard.test', '[DEMO] Q&A', NULL, 'sent', 'opened', NULL, 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-08 15:53:55.313656+00', NULL, NULL, '3', '0'),
  ('f268a5ef-967e-40aa-a516-683eaba135f6', NULL, 'Tomás Rivera', 'tomas.rivera@demo-northwest.test', '[DEMO] Commitment confirm', NULL, 'sent', 'clicked', NULL, 'ccd915c1-c6f7-4820-ab35-95842b5534c0', '2026-06-15 15:53:55.313656+00', '2026-06-14 15:53:55.313656+00', '2026-06-14 15:53:55.313656+00', NULL, '2', '1')
ON CONFLICT DO NOTHING;

COMMIT;

SET session_replication_role = DEFAULT;

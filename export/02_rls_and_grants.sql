-- ============================================================================
--  02_rls_and_grants.sql — Data API GRANTs + RLS policies
-- ============================================================================
--  Run AFTER 01_schema.sql in Supabase Dashboard → SQL Editor.
-- ============================================================================

-- ── GRANTs ──────────────────────────────────────────────────────────────────
GRANT SELECT, INSERT, UPDATE, DELETE ON public.api_logs TO authenticated;
GRANT ALL ON public.api_logs TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.apollo_enrollments TO authenticated;
GRANT ALL ON public.apollo_enrollments TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_settings TO authenticated;
GRANT ALL ON public.app_settings TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.audit_log TO authenticated;
GRANT ALL ON public.audit_log TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_statements TO authenticated;
GRANT ALL ON public.client_statements TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_tax_documents TO authenticated;
GRANT ALL ON public.client_tax_documents TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clients TO authenticated;
GRANT ALL ON public.clients TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.collateral TO authenticated;
GRANT ALL ON public.collateral TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.compliance_attestations TO authenticated;
GRANT ALL ON public.compliance_attestations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.deals TO authenticated;
GRANT ALL ON public.deals TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.distributions TO authenticated;
GRANT ALL ON public.distributions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_drafts TO authenticated;
GRANT ALL ON public.email_drafts TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_sequence_enrollments TO authenticated;
GRANT ALL ON public.email_sequence_enrollments TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_sequence_events TO authenticated;
GRANT ALL ON public.email_sequence_events TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_sequence_steps TO authenticated;
GRANT ALL ON public.email_sequence_steps TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_sequences TO authenticated;
GRANT ALL ON public.email_sequences TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_templates TO authenticated;
GRANT ALL ON public.email_templates TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.family_offices TO authenticated;
GRANT ALL ON public.family_offices TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.firm_executives TO authenticated;
GRANT ALL ON public.firm_executives TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.firm_intel TO authenticated;
GRANT ALL ON public.firm_intel TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.firms TO authenticated;
GRANT ALL ON public.firms TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.follow_up_tasks TO authenticated;
GRANT ALL ON public.follow_up_tasks TO service_role;
GRANT INSERT ON public.follow_up_tasks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fund_reports TO authenticated;
GRANT ALL ON public.fund_reports TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fund_update_deliveries TO authenticated;
GRANT ALL ON public.fund_update_deliveries TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fund_update_share_links TO authenticated;
GRANT ALL ON public.fund_update_share_links TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.historical_context TO authenticated;
GRANT ALL ON public.historical_context TO service_role;
GRANT INSERT ON public.historical_context TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.investor_allocations TO authenticated;
GRANT ALL ON public.investor_allocations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.investors TO authenticated;
GRANT ALL ON public.investors TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kpc_news TO authenticated;
GRANT ALL ON public.kpc_news TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.leads TO authenticated;
GRANT ALL ON public.leads TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.model_portfolio_allocations TO authenticated;
GRANT ALL ON public.model_portfolio_allocations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.model_portfolios TO authenticated;
GRANT ALL ON public.model_portfolios TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

-- ── RLS POLICIES ────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Admins can delete allocations" ON public.investor_allocations;
CREATE POLICY "Admins can delete allocations" ON public.investor_allocations FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete client_statements" ON public.client_statements;
CREATE POLICY "Admins can delete client_statements" ON public.client_statements FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete investors" ON public.investors;
CREATE POLICY "Admins can delete investors" ON public.investors FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete kpc_news" ON public.kpc_news;
CREATE POLICY "Admins can delete kpc_news" ON public.kpc_news FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete tax documents" ON public.client_tax_documents;
CREATE POLICY "Admins can delete tax documents" ON public.client_tax_documents FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert allocations" ON public.investor_allocations;
CREATE POLICY "Admins can insert allocations" ON public.investor_allocations FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert any profile" ON public.profiles;
CREATE POLICY "Admins can insert any profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert client_statements" ON public.client_statements;
CREATE POLICY "Admins can insert client_statements" ON public.client_statements FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert investors" ON public.investors;
CREATE POLICY "Admins can insert investors" ON public.investors FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert kpc_news" ON public.kpc_news;
CREATE POLICY "Admins can insert kpc_news" ON public.kpc_news FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can insert tax documents" ON public.client_tax_documents;
CREATE POLICY "Admins can insert tax documents" ON public.client_tax_documents FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update allocations" ON public.investor_allocations;
CREATE POLICY "Admins can update allocations" ON public.investor_allocations FOR UPDATE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile" ON public.profiles FOR UPDATE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update client_statements" ON public.client_statements;
CREATE POLICY "Admins can update client_statements" ON public.client_statements FOR UPDATE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update investors" ON public.investors;
CREATE POLICY "Admins can update investors" ON public.investors FOR UPDATE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update kpc_news" ON public.kpc_news;
CREATE POLICY "Admins can update kpc_news" ON public.kpc_news FOR UPDATE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update tax documents" ON public.client_tax_documents;
CREATE POLICY "Admins can update tax documents" ON public.client_tax_documents FOR UPDATE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins manage all drafts" ON public.email_drafts;
CREATE POLICY "Admins manage all drafts" ON public.email_drafts TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Anon can insert follow_up_tasks" ON public.follow_up_tasks;
CREATE POLICY "Anon can insert follow_up_tasks" ON public.follow_up_tasks FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "Anon can insert historical_context" ON public.historical_context;
CREATE POLICY "Anon can insert historical_context" ON public.historical_context FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete fund_reports" ON public.fund_reports;
CREATE POLICY "Anyone can delete fund_reports" ON public.fund_reports FOR DELETE USING (true);

DROP POLICY IF EXISTS "Anyone can delete model_portfolio_allocations" ON public.model_portfolio_allocations;
CREATE POLICY "Anyone can delete model_portfolio_allocations" ON public.model_portfolio_allocations FOR DELETE USING (true);

DROP POLICY IF EXISTS "Anyone can delete model_portfolios" ON public.model_portfolios;
CREATE POLICY "Anyone can delete model_portfolios" ON public.model_portfolios FOR DELETE USING (true);

DROP POLICY IF EXISTS "Anyone can insert deliveries" ON public.fund_update_deliveries;
CREATE POLICY "Anyone can insert deliveries" ON public.fund_update_deliveries FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can insert fund_reports" ON public.fund_reports;
CREATE POLICY "Anyone can insert fund_reports" ON public.fund_reports FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can insert model_portfolio_allocations" ON public.model_portfolio_allocations;
CREATE POLICY "Anyone can insert model_portfolio_allocations" ON public.model_portfolio_allocations FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can insert model_portfolios" ON public.model_portfolios;
CREATE POLICY "Anyone can insert model_portfolios" ON public.model_portfolios FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can insert share links" ON public.fund_update_share_links;
CREATE POLICY "Anyone can insert share links" ON public.fund_update_share_links FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update deliveries" ON public.fund_update_deliveries;
CREATE POLICY "Anyone can update deliveries" ON public.fund_update_deliveries FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Anyone can update fund_reports" ON public.fund_reports;
CREATE POLICY "Anyone can update fund_reports" ON public.fund_reports FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Anyone can update model_portfolio_allocations" ON public.model_portfolio_allocations;
CREATE POLICY "Anyone can update model_portfolio_allocations" ON public.model_portfolio_allocations FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Anyone can update model_portfolios" ON public.model_portfolios;
CREATE POLICY "Anyone can update model_portfolios" ON public.model_portfolios FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Anyone can view collateral" ON public.collateral;
CREATE POLICY "Anyone can view collateral" ON public.collateral FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can view deliveries" ON public.fund_update_deliveries;
CREATE POLICY "Anyone can view deliveries" ON public.fund_update_deliveries FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can view fund_reports" ON public.fund_reports;
CREATE POLICY "Anyone can view fund_reports" ON public.fund_reports FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can view model_portfolio_allocations" ON public.model_portfolio_allocations;
CREATE POLICY "Anyone can view model_portfolio_allocations" ON public.model_portfolio_allocations FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can view model_portfolios" ON public.model_portfolios;
CREATE POLICY "Anyone can view model_portfolios" ON public.model_portfolios FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can view share links" ON public.fund_update_share_links;
CREATE POLICY "Anyone can view share links" ON public.fund_update_share_links FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete clients" ON public.clients;
CREATE POLICY "Authenticated users can delete clients" ON public.clients FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete collateral" ON public.collateral;
CREATE POLICY "Authenticated users can delete collateral" ON public.collateral FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete email_templates" ON public.email_templates;
CREATE POLICY "Authenticated users can delete email_templates" ON public.email_templates FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete enrollments" ON public.email_sequence_enrollments;
CREATE POLICY "Authenticated users can delete enrollments" ON public.email_sequence_enrollments FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete firm_executives" ON public.firm_executives;
CREATE POLICY "Authenticated users can delete firm_executives" ON public.firm_executives FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete firms" ON public.firms;
CREATE POLICY "Authenticated users can delete firms" ON public.firms FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete profiles" ON public.profiles;
CREATE POLICY "Authenticated users can delete profiles" ON public.profiles FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete sequences" ON public.email_sequences;
CREATE POLICY "Authenticated users can delete sequences" ON public.email_sequences FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete steps" ON public.email_sequence_steps;
CREATE POLICY "Authenticated users can delete steps" ON public.email_sequence_steps FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert api_logs" ON public.api_logs;
CREATE POLICY "Authenticated users can insert api_logs" ON public.api_logs FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert clients" ON public.clients;
CREATE POLICY "Authenticated users can insert clients" ON public.clients FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert collateral" ON public.collateral;
CREATE POLICY "Authenticated users can insert collateral" ON public.collateral FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert email_templates" ON public.email_templates;
CREATE POLICY "Authenticated users can insert email_templates" ON public.email_templates FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert enrollments" ON public.apollo_enrollments;
CREATE POLICY "Authenticated users can insert enrollments" ON public.apollo_enrollments FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert enrollments" ON public.email_sequence_enrollments;
CREATE POLICY "Authenticated users can insert enrollments" ON public.email_sequence_enrollments FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert events" ON public.email_sequence_events;
CREATE POLICY "Authenticated users can insert events" ON public.email_sequence_events FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert family_offices" ON public.family_offices;
CREATE POLICY "Authenticated users can insert family_offices" ON public.family_offices FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert firm_executives" ON public.firm_executives;
CREATE POLICY "Authenticated users can insert firm_executives" ON public.firm_executives FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert firm_intel" ON public.firm_intel;
CREATE POLICY "Authenticated users can insert firm_intel" ON public.firm_intel FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert firms" ON public.firms;
CREATE POLICY "Authenticated users can insert firms" ON public.firms FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert historical_context" ON public.historical_context;
CREATE POLICY "Authenticated users can insert historical_context" ON public.historical_context FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert leads" ON public.leads;
CREATE POLICY "Authenticated users can insert leads" ON public.leads FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert sequences" ON public.email_sequences;
CREATE POLICY "Authenticated users can insert sequences" ON public.email_sequences FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can insert steps" ON public.email_sequence_steps;
CREATE POLICY "Authenticated users can insert steps" ON public.email_sequence_steps FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update clients" ON public.clients;
CREATE POLICY "Authenticated users can update clients" ON public.clients FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update collateral" ON public.collateral;
CREATE POLICY "Authenticated users can update collateral" ON public.collateral FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update email_templates" ON public.email_templates;
CREATE POLICY "Authenticated users can update email_templates" ON public.email_templates FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update enrollments" ON public.email_sequence_enrollments;
CREATE POLICY "Authenticated users can update enrollments" ON public.email_sequence_enrollments FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update family_offices" ON public.family_offices;
CREATE POLICY "Authenticated users can update family_offices" ON public.family_offices FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update firm_executives" ON public.firm_executives;
CREATE POLICY "Authenticated users can update firm_executives" ON public.firm_executives FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update firm_intel" ON public.firm_intel;
CREATE POLICY "Authenticated users can update firm_intel" ON public.firm_intel FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update firms" ON public.firms;
CREATE POLICY "Authenticated users can update firms" ON public.firms FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update follow_up_tasks" ON public.follow_up_tasks;
CREATE POLICY "Authenticated users can update follow_up_tasks" ON public.follow_up_tasks FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update leads" ON public.leads;
CREATE POLICY "Authenticated users can update leads" ON public.leads FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update sequences" ON public.email_sequences;
CREATE POLICY "Authenticated users can update sequences" ON public.email_sequences FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can update steps" ON public.email_sequence_steps;
CREATE POLICY "Authenticated users can update steps" ON public.email_sequence_steps FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can upsert app_settings" ON public.app_settings;
CREATE POLICY "Authenticated users can upsert app_settings" ON public.app_settings TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view allocations" ON public.investor_allocations;
CREATE POLICY "Authenticated users can view allocations" ON public.investor_allocations FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view api_logs" ON public.api_logs;
CREATE POLICY "Authenticated users can view api_logs" ON public.api_logs FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view app_settings" ON public.app_settings;
CREATE POLICY "Authenticated users can view app_settings" ON public.app_settings FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view attestations" ON public.compliance_attestations;
CREATE POLICY "Authenticated users can view attestations" ON public.compliance_attestations FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view audit logs" ON public.audit_log;
CREATE POLICY "Authenticated users can view audit logs" ON public.audit_log FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view client_statements" ON public.client_statements;
CREATE POLICY "Authenticated users can view client_statements" ON public.client_statements FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view clients" ON public.clients;
CREATE POLICY "Authenticated users can view clients" ON public.clients FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view deals" ON public.deals;
CREATE POLICY "Authenticated users can view deals" ON public.deals FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view distributions" ON public.distributions;
CREATE POLICY "Authenticated users can view distributions" ON public.distributions FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view email_templates" ON public.email_templates;
CREATE POLICY "Authenticated users can view email_templates" ON public.email_templates FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view enrollments" ON public.apollo_enrollments;
CREATE POLICY "Authenticated users can view enrollments" ON public.apollo_enrollments FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view enrollments" ON public.email_sequence_enrollments;
CREATE POLICY "Authenticated users can view enrollments" ON public.email_sequence_enrollments FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view events" ON public.email_sequence_events;
CREATE POLICY "Authenticated users can view events" ON public.email_sequence_events FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view family_offices" ON public.family_offices;
CREATE POLICY "Authenticated users can view family_offices" ON public.family_offices FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view firm_executives" ON public.firm_executives;
CREATE POLICY "Authenticated users can view firm_executives" ON public.firm_executives FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view firm_intel" ON public.firm_intel;
CREATE POLICY "Authenticated users can view firm_intel" ON public.firm_intel FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view firms" ON public.firms;
CREATE POLICY "Authenticated users can view firms" ON public.firms FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view follow_up_tasks" ON public.follow_up_tasks;
CREATE POLICY "Authenticated users can view follow_up_tasks" ON public.follow_up_tasks FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view historical_context" ON public.historical_context;
CREATE POLICY "Authenticated users can view historical_context" ON public.historical_context FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view investors" ON public.investors;
CREATE POLICY "Authenticated users can view investors" ON public.investors FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view kpc_news" ON public.kpc_news;
CREATE POLICY "Authenticated users can view kpc_news" ON public.kpc_news FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view leads" ON public.leads;
CREATE POLICY "Authenticated users can view leads" ON public.leads FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view sequences" ON public.email_sequences;
CREATE POLICY "Authenticated users can view sequences" ON public.email_sequences FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view steps" ON public.email_sequence_steps;
CREATE POLICY "Authenticated users can view steps" ON public.email_sequence_steps FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can view tax documents" ON public.client_tax_documents;
CREATE POLICY "Authenticated users can view tax documents" ON public.client_tax_documents FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Profiles are viewable by authenticated users" ON public.profiles;
CREATE POLICY "Profiles are viewable by authenticated users" ON public.profiles FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Service role can insert follow_up_tasks" ON public.follow_up_tasks;
CREATE POLICY "Service role can insert follow_up_tasks" ON public.follow_up_tasks FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Superusers can review distributions" ON public.distributions;
CREATE POLICY "Superusers can review distributions" ON public.distributions FOR UPDATE TO authenticated USING (public.is_superuser(auth.uid()));

DROP POLICY IF EXISTS "Users can attest for themselves" ON public.compliance_attestations;
CREATE POLICY "Users can attest for themselves" ON public.compliance_attestations FOR INSERT TO authenticated WITH CHECK ((profile_id IN ( SELECT profiles.id
   FROM public.profiles
  WHERE (profiles.user_id = auth.uid()))));

DROP POLICY IF EXISTS "Users can insert deals they own" ON public.deals;
CREATE POLICY "Users can insert deals they own" ON public.deals FOR INSERT TO authenticated WITH CHECK ((created_by IN ( SELECT profiles.id
   FROM public.profiles
  WHERE (profiles.user_id = auth.uid()))));

DROP POLICY IF EXISTS "Users can insert distributions they sent" ON public.distributions;
CREATE POLICY "Users can insert distributions they sent" ON public.distributions FOR INSERT TO authenticated WITH CHECK ((sent_by IN ( SELECT profiles.id
   FROM public.profiles
  WHERE (profiles.user_id = auth.uid()))));

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK ((auth.uid() = user_id));

DROP POLICY IF EXISTS "Users can update deals they own or are assigned" ON public.deals;
CREATE POLICY "Users can update deals they own or are assigned" ON public.deals FOR UPDATE TO authenticated USING (((owner_id IN ( SELECT profiles.id
   FROM public.profiles
  WHERE (profiles.user_id = auth.uid()))) OR (created_by IN ( SELECT profiles.id
   FROM public.profiles
  WHERE (profiles.user_id = auth.uid())))));

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING ((auth.uid() = user_id));

DROP POLICY IF EXISTS "Users manage their own drafts" ON public.email_drafts;
CREATE POLICY "Users manage their own drafts" ON public.email_drafts TO authenticated USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));

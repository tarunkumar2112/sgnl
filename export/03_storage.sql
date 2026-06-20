-- ============================================================================
--  03_storage.sql — Storage buckets + policies
-- ============================================================================

-- buckets
INSERT INTO storage.buckets (id, name, public) VALUES
  ('fund-reports', 'fund-reports', false),
  ('collateral-uploads', 'collateral-uploads', false),
  ('client-statements', 'client-statements', false),
  ('collateral', 'collateral', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Admins can delete client statements files" ON storage.objects;
CREATE POLICY "Admins can delete client statements files" ON storage.objects FOR DELETE TO authenticated
  USING (((bucket_id = 'client-statements'::text) AND is_admin(auth.uid())));

DROP POLICY IF EXISTS "Admins can upload client statements" ON storage.objects;
CREATE POLICY "Admins can upload client statements" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (((bucket_id = 'client-statements'::text) AND is_admin(auth.uid())));

DROP POLICY IF EXISTS "Authenticated can read client statements" ON storage.objects;
CREATE POLICY "Authenticated can read client statements" ON storage.objects FOR SELECT TO authenticated
  USING ((bucket_id = 'client-statements'::text));

DROP POLICY IF EXISTS "Authenticated users can delete client-statements" ON storage.objects;
CREATE POLICY "Authenticated users can delete client-statements" ON storage.objects FOR DELETE TO authenticated
  USING ((bucket_id = 'client-statements'::text));

DROP POLICY IF EXISTS "Authenticated users can delete collateral" ON storage.objects;
CREATE POLICY "Authenticated users can delete collateral" ON storage.objects FOR DELETE TO authenticated
  USING ((bucket_id = 'collateral-uploads'::text));

DROP POLICY IF EXISTS "Authenticated users can list fund reports" ON storage.objects;
CREATE POLICY "Authenticated users can list fund reports" ON storage.objects FOR SELECT TO authenticated
  USING ((bucket_id = 'fund-reports'::text));

DROP POLICY IF EXISTS "Authenticated users can read client-statements" ON storage.objects;
CREATE POLICY "Authenticated users can read client-statements" ON storage.objects FOR SELECT TO authenticated
  USING ((bucket_id = 'client-statements'::text));

DROP POLICY IF EXISTS "Authenticated users can read collateral" ON storage.objects;
CREATE POLICY "Authenticated users can read collateral" ON storage.objects FOR SELECT TO authenticated
  USING ((bucket_id = 'collateral-uploads'::text));

DROP POLICY IF EXISTS "Authenticated users can read fund reports" ON storage.objects;
CREATE POLICY "Authenticated users can read fund reports" ON storage.objects FOR SELECT TO authenticated
  USING ((bucket_id = 'fund-reports'::text));

DROP POLICY IF EXISTS "Authenticated users can update client-statements" ON storage.objects;
CREATE POLICY "Authenticated users can update client-statements" ON storage.objects FOR UPDATE TO authenticated
  USING ((bucket_id = 'client-statements'::text));

DROP POLICY IF EXISTS "Authenticated users can upload collateral" ON storage.objects;
CREATE POLICY "Authenticated users can upload collateral" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK ((bucket_id = 'collateral-uploads'::text));

DROP POLICY IF EXISTS "Authenticated users can upload fund reports" ON storage.objects;
CREATE POLICY "Authenticated users can upload fund reports" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK ((bucket_id = 'fund-reports'::text));

DROP POLICY IF EXISTS "Authenticated users can upload to client-statements" ON storage.objects;
CREATE POLICY "Authenticated users can upload to client-statements" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK ((bucket_id = 'client-statements'::text));

DROP POLICY IF EXISTS "Public read collateral" ON storage.objects;
CREATE POLICY "Public read collateral" ON storage.objects FOR SELECT TO public
  USING ((bucket_id = 'collateral'::text));

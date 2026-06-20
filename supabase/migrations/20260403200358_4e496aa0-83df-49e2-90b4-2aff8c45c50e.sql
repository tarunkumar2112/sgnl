
-- Create storage bucket for collateral uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('collateral-uploads', 'collateral-uploads', false);

-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload collateral" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'collateral-uploads');

-- Allow authenticated users to read their uploads
CREATE POLICY "Authenticated users can read collateral" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'collateral-uploads');

-- Allow authenticated users to delete their uploads
CREATE POLICY "Authenticated users can delete collateral" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'collateral-uploads');

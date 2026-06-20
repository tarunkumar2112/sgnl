
-- Create storage bucket for fund report PDFs
INSERT INTO storage.buckets (id, name, public)
VALUES ('fund-reports', 'fund-reports', false)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to fund-reports bucket
CREATE POLICY "Authenticated users can upload fund reports"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'fund-reports');

-- Allow authenticated users to read fund reports
CREATE POLICY "Authenticated users can read fund reports"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'fund-reports');

-- Allow authenticated users to list fund reports
CREATE POLICY "Authenticated users can list fund reports"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'fund-reports');

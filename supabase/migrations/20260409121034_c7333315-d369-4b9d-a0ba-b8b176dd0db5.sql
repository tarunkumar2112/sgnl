-- Allow authenticated users to upload to client-statements bucket
CREATE POLICY "Authenticated users can upload to client-statements"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'client-statements');

-- Allow authenticated users to read from client-statements bucket
CREATE POLICY "Authenticated users can read client-statements"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'client-statements');

-- Allow authenticated users to update in client-statements bucket
CREATE POLICY "Authenticated users can update client-statements"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'client-statements');

-- Allow authenticated users to delete from client-statements bucket
CREATE POLICY "Authenticated users can delete client-statements"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'client-statements');
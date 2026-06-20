
-- Allow authenticated users to delete firms
CREATE POLICY "Authenticated users can delete firms"
ON public.firms
FOR DELETE
TO authenticated
USING (true);

-- Allow authenticated users to delete clients
CREATE POLICY "Authenticated users can delete clients"
ON public.clients
FOR DELETE
TO authenticated
USING (true);

-- Allow authenticated users to delete profiles
CREATE POLICY "Authenticated users can delete profiles"
ON public.profiles
FOR DELETE
TO authenticated
USING (true);


DROP POLICY IF EXISTS "Authenticated users can view collateral" ON public.collateral;
CREATE POLICY "Anyone can view collateral" ON public.collateral FOR SELECT USING (true);

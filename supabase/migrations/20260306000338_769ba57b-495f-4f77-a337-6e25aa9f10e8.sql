
-- Drop restrictive policies and recreate as permissive
DROP POLICY IF EXISTS "Authenticated users can view fund_reports" ON public.fund_reports;
DROP POLICY IF EXISTS "Authenticated users can insert fund_reports" ON public.fund_reports;
DROP POLICY IF EXISTS "Authenticated users can update fund_reports" ON public.fund_reports;
DROP POLICY IF EXISTS "Authenticated users can delete fund_reports" ON public.fund_reports;

CREATE POLICY "Anyone can view fund_reports" ON public.fund_reports FOR SELECT USING (true);
CREATE POLICY "Anyone can insert fund_reports" ON public.fund_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update fund_reports" ON public.fund_reports FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete fund_reports" ON public.fund_reports FOR DELETE USING (true);

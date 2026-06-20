-- Fix overly permissive INSERT policy on profiles
DROP POLICY "Admins can insert profiles" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Fix overly permissive INSERT on deals
DROP POLICY "Authenticated users can insert deals" ON public.deals;
CREATE POLICY "Users can insert deals they own"
  ON public.deals FOR INSERT
  TO authenticated
  WITH CHECK (created_by IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()));

-- Fix overly permissive UPDATE on deals
DROP POLICY "Authenticated users can update deals" ON public.deals;
CREATE POLICY "Users can update deals they own or are assigned"
  ON public.deals FOR UPDATE
  TO authenticated
  USING (
    owner_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
    OR created_by IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  );
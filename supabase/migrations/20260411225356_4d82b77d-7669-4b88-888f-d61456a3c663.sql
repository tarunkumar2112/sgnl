
-- Create trigger for auto-creating profiles on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _name text;
  _initials text;
BEGIN
  _name := COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1));
  _initials := UPPER(LEFT(_name, 1) || COALESCE(LEFT(split_part(_name, ' ', 2), 1), ''));

  INSERT INTO public.profiles (user_id, email, full_name, avatar_initials, role)
  VALUES (NEW.id, NEW.email, _name, _initials, 'admin')
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Create trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create profile for existing admin user
INSERT INTO public.profiles (user_id, email, full_name, avatar_initials, role, contact_type, data_visibility)
VALUES (
  '62ea15ae-11bf-4cea-bdb4-c02a4e10ec67',
  'admin@test.com',
  'Admin User',
  'AU',
  'admin',
  'wealth_advisor',
  'all'
)
ON CONFLICT (user_id) DO UPDATE SET role = 'admin', data_visibility = 'all';

-- Also create profile for the other user
INSERT INTO public.profiles (user_id, email, full_name, avatar_initials, role, contact_type, data_visibility)
VALUES (
  'c4c3cea9-f747-43ee-a359-8306b1101176',
  'sean.westley@gmail.com',
  'Sean Wes',
  'SW',
  'admin',
  'wealth_advisor',
  'all'
)
ON CONFLICT (user_id) DO UPDATE SET role = 'admin', data_visibility = 'all';

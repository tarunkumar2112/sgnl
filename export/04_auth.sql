-- ============================================================================
--  04_auth.sql — Auth integration (trigger only)
-- ============================================================================
--  The handle_new_user() function is already created in 01_schema.sql.
--  Here we attach the trigger to auth.users so signups auto-create profiles.
-- ============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── NOTE ───────────────────────────────────────────────────────────────────
-- auth.users rows cannot be migrated via SQL (Supabase encrypts passwords).
-- After running all SQL files, create your admin user in:
--   Supabase Dashboard → Authentication → Users → Add user
-- The trigger above will auto-create the matching profile row.
-- ============================================================================

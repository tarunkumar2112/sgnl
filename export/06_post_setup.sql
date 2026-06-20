-- ============================================================================
--  06_post_setup.sql — Post-load housekeeping
-- ============================================================================
--  Run AFTER 05_seed_data.sql.
-- ============================================================================

-- Ensure normal trigger / FK enforcement is on (in case 05 was interrupted).
SET session_replication_role = DEFAULT;

-- Refresh planner statistics for all loaded tables.
ANALYZE;

-- Reset any owned sequences to MAX(id)+1 (UUID PKs are unaffected; this is a no-op for them).
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT n.nspname AS schema, c.relname AS seq,
           t.relname AS tbl, a.attname AS col
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    JOIN pg_depend d ON d.objid = c.oid AND d.deptype = 'a'
    JOIN pg_class t ON t.oid = d.refobjid
    JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = d.refobjsubid
    WHERE c.relkind = 'S' AND n.nspname = 'public'
  LOOP
    EXECUTE format(
      'SELECT setval(%L, COALESCE((SELECT MAX(%I)+1 FROM %I.%I), 1), false)',
      r.schema || '.' || r.seq, r.col, r.schema, r.tbl
    );
  END LOOP;
END $$;

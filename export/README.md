# Project export → new Supabase project

Six SQL files + an edge-functions folder, in the order they must be applied.

---

## Prerequisites

- A new, empty Supabase project (note its `project-ref` and database password).
- Supabase CLI installed and logged in (`supabase login`).
- `psql` available locally (for step 5 only — Windows: install PostgreSQL command-line tools from postgresql.org).

---

## Run order

| # | File                       | Where to run                         | Notes |
|---|----------------------------|--------------------------------------|-------|
| 1 | `01_schema.sql`            | Supabase Dashboard → SQL Editor      | Tables, types, functions, triggers, indexes, FKs. Idempotent. |
| 2 | `02_rls_and_grants.sql`    | Supabase Dashboard → SQL Editor      | GRANTs for the Data API + every RLS policy. |
| 3 | `03_storage.sql`           | Supabase Dashboard → SQL Editor      | Storage buckets + storage policies. |
| 4 | `04_auth.sql`              | Supabase Dashboard → SQL Editor      | `on_auth_user_created` trigger. |
| 5 | `05_seed_data.sql`         | **`psql`** (NOT the SQL Editor)      | Bulk row data via `COPY`. The SQL Editor cannot run `COPY FROM stdin`. |
| 6 | `06_post_setup.sql`        | Supabase Dashboard → SQL Editor      | `ANALYZE`, sequence resets, re-enable triggers. |
| 7 | Create admin user          | Dashboard → Authentication → Users   | The `handle_new_user()` trigger auto-creates the matching profile. |
| 8 | Deploy edge functions      | CLI                                  | See below. |
| 9 | Push secrets               | CLI                                  | See below. |

### Step 5 — running `05_seed_data.sql` with psql

```powershell
# Windows PowerShell
$env:PGPASSWORD = "<db-password>"
psql -h db.<project-ref>.supabase.co -p 5432 -U postgres -d postgres -f 05_seed_data.sql
```

```bash
# macOS / Linux
PGPASSWORD='<db-password>' psql -h db.<project-ref>.supabase.co -p 5432 -U postgres -d postgres -f 05_seed_data.sql
```

The file wraps the load in `SET session_replication_role = replica;` so FK constraints and triggers don't fire during the bulk insert. `06_post_setup.sql` restores normal mode.

### Step 8 — deploy all edge functions

```powershell
# from the export/ folder
Get-ChildItem -Directory functions | ForEach-Object {
  supabase functions deploy $_.Name --project-ref <project-ref>
}
```

```bash
for d in functions/*/; do
  supabase functions deploy "$(basename "$d")" --project-ref <project-ref>
done
```

### Step 9 — push secrets

Fill in `.env.example` with real values, then:

```bash
supabase secrets set --env-file .env.example --project-ref <project-ref>
```

---

## Notes & caveats

- **`auth.users` is not exported.** Supabase encrypts password hashes and they cannot be migrated via SQL. The first sign-in must be a fresh user you create in the Dashboard (step 7). Existing profile rows that reference old user UUIDs are loaded but will be orphaned — harmless, you can delete them.
- **Re-running is safe.** Every SQL file is idempotent (`IF NOT EXISTS`, `DROP … IF EXISTS`, `ON CONFLICT DO NOTHING`).
- **Storage objects (the actual files inside the buckets) are not exported.** Only bucket definitions and access policies. Re-upload files as needed.
- See `AUDIT.md` for the issues that were fixed during this export regeneration.


-- Must update 2025-12 first to avoid conflicts with the unique constraint (formidium_id, period)
-- Step 1: Rename 2026-01 to a temp value to avoid collision
UPDATE public.client_statements SET period = '2026-02', file_path = REPLACE(file_path, '2026-01', '2026-02') WHERE period = '2026-01';

-- Step 2: Rename 2025-12 to 2026-01
UPDATE public.client_statements SET period = '2026-01', file_path = REPLACE(file_path, '2025-12', '2026-01') WHERE period = '2025-12';

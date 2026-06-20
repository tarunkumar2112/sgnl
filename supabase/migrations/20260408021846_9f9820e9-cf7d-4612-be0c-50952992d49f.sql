-- Fix Excel serial date periods to YYYY-MM format
-- 46022.79... = 2025-12-31 → period should be 2025-12
-- 46053.79... = 2026-01-31 → period should be 2026-01
UPDATE client_statements SET period = '2025-12' WHERE period = '46022.791666666664';
UPDATE client_statements SET period = '2026-01' WHERE period = '46053.791666666664';

-- Also fix file_path prefixes that use the serial numbers
UPDATE client_statements SET file_path = REPLACE(file_path, '46022.791666666664/', '2025-12/') WHERE file_path LIKE '46022.791666666664/%';
UPDATE client_statements SET file_path = REPLACE(file_path, '46053.791666666664/', '2026-01/') WHERE file_path LIKE '46053.791666666664/%';
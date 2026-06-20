-- Delete the bad-year duplicates where a correct 2025 row already exists
DELETE FROM public.client_tax_documents
WHERE tax_year != 2025
  AND (formidium_id, document_type) IN (
    SELECT formidium_id, document_type
    FROM public.client_tax_documents
    WHERE tax_year = 2025
  );

-- Now fix any remaining non-2025 rows
UPDATE public.client_tax_documents
SET tax_year = 2025
WHERE tax_year != 2025;
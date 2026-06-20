
-- First remove the duplicate profile to free the user_id
DELETE FROM public.profiles
WHERE id = '857bf95d-ab82-4c33-8755-e34a373e9376';

-- Now link Charles's auth user to his main profile
UPDATE public.profiles
SET user_id = '3dc264b1-7e40-4db9-b6eb-fbd671c93c3f'
WHERE id = '2e92eb17-ec4b-425d-9fec-35aba37b79d4';

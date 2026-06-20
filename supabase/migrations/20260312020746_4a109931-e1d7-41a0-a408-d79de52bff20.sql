
ALTER TABLE public.profiles ADD COLUMN owner_id uuid REFERENCES public.profiles(id) DEFAULT NULL;

CREATE INDEX idx_profiles_owner_id ON public.profiles(owner_id);

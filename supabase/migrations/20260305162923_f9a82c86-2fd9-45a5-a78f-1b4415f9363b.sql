-- Create audit_log table
CREATE TABLE public.audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data JSONB,
  new_data JSONB,
  changed_by UUID REFERENCES public.profiles(id),
  changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Everyone authenticated can read audit logs
CREATE POLICY "Authenticated users can view audit logs"
  ON public.audit_log FOR SELECT
  TO authenticated
  USING (true);

-- No one can insert/update/delete via client — only the trigger writes
-- (no INSERT/UPDATE/DELETE policies = blocked by RLS)

-- Index for fast lookups
CREATE INDEX idx_audit_log_table_record ON public.audit_log (table_name, record_id);
CREATE INDEX idx_audit_log_changed_at ON public.audit_log (changed_at DESC);

-- Generic audit trigger function
CREATE OR REPLACE FUNCTION public.audit_trigger_fn()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _record_id UUID;
  _old JSONB;
  _new JSONB;
BEGIN
  IF TG_OP = 'DELETE' THEN
    _record_id := OLD.id;
    _old := to_jsonb(OLD);
    _new := NULL;
  ELSIF TG_OP = 'INSERT' THEN
    _record_id := NEW.id;
    _old := NULL;
    _new := to_jsonb(NEW);
  ELSE
    _record_id := NEW.id;
    _old := to_jsonb(OLD);
    _new := to_jsonb(NEW);
  END IF;

  INSERT INTO public.audit_log (table_name, record_id, action, old_data, new_data)
  VALUES (TG_TABLE_NAME, _record_id, TG_OP, _old, _new);

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

-- Attach trigger to deals (pipeline)
CREATE TRIGGER audit_deals
  AFTER INSERT OR UPDATE OR DELETE ON public.deals
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();
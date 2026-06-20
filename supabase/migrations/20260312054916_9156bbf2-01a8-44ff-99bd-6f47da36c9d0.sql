
CREATE TABLE public.follow_up_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  delivery_id UUID REFERENCES public.fund_update_deliveries(id) ON DELETE CASCADE NOT NULL,
  trigger_type TEXT NOT NULL DEFAULT 'open',
  recipient_name TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  sender_profile_id UUID REFERENCES public.profiles(id),
  note TEXT NOT NULL,
  due_date DATE NOT NULL,
  done BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.follow_up_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view follow_up_tasks"
  ON public.follow_up_tasks FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can update follow_up_tasks"
  ON public.follow_up_tasks FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Service role can insert follow_up_tasks"
  ON public.follow_up_tasks FOR INSERT TO authenticated WITH CHECK (true);

-- Allow the service role (webhook) to insert
CREATE POLICY "Anon can insert follow_up_tasks"
  ON public.follow_up_tasks FOR INSERT TO anon WITH CHECK (true);

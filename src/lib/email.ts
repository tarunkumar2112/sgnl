import { supabase } from "@/integrations/supabase/client";

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  templateId?: string;
  dynamicTemplateData?: Record<string, unknown>;
}

export async function sendEmail(options: SendEmailOptions) {
  const { data, error } = await supabase.functions.invoke("send-email", {
    body: options,
  });

  if (error) throw new Error(`Email send failed: ${error.message}`);
  if (!data?.success) throw new Error(data?.error || "Email send failed");

  return data;
}

import { supabase } from "@/integrations/supabase/client";

interface EnrichAdvisorOptions {
  profileId: string;
  email?: string;
  linkedinUrl?: string;
}

interface EnrichmentResult {
  jobTitle: string | null;
  photoUrl: string | null;
  location: string | null;
  linkedinUrl: string | null;
}

export async function enrichAdvisor(
  options: EnrichAdvisorOptions
): Promise<EnrichmentResult> {
  const { data, error } = await supabase.functions.invoke("enrich-advisor", {
    body: options,
  });

  if (error) throw new Error(`Enrichment failed: ${error.message}`);
  if (!data?.success) throw new Error(data?.error || "Enrichment failed");

  return data.data as EnrichmentResult;
}

interface DeepEnrichOptions {
  profileId: string;
  email?: string;
  firmWebsite?: string;
}

export async function deepEnrich(
  options: DeepEnrichOptions
): Promise<Record<string, unknown>> {
  const { data, error } = await supabase.functions.invoke("deep-enrich", {
    body: options,
  });

  if (error) throw new Error(`Deep enrichment failed: ${error.message}`);
  if (!data?.success) throw new Error(data?.error || "Deep enrichment failed");

  return data.updates;
}

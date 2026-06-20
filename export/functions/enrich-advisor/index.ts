import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface EnrichRequest {
  profileId: string;
  email?: string;
  linkedinUrl?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
  if (!APOLLO_API_KEY) {
    return new Response(
      JSON.stringify({ success: false, error: "APOLLO_API_KEY is not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const { profileId, email, linkedinUrl } = (await req.json()) as EnrichRequest;

    if (!profileId || (!email && !linkedinUrl)) {
      return new Response(
        JSON.stringify({ success: false, error: "profileId and either email or linkedinUrl required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const apolloBody: Record<string, unknown> = { run_waterfall_email: true, run_waterfall_phone: true };
    if (email) apolloBody.email = email;
    if (linkedinUrl) apolloBody.linkedin_url = linkedinUrl;

    const apolloRes = await fetch("https://api.apollo.io/v1/people/match", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": APOLLO_API_KEY,
      },
      body: JSON.stringify(apolloBody),
    });

    if (!apolloRes.ok) {
      const errText = await apolloRes.text();
      throw new Error(`Apollo API error [${apolloRes.status}]: ${errText}`);
    }

    const apolloData = await apolloRes.json();
    const person = apolloData.person;

    if (!person) {
      return new Response(
        JSON.stringify({ success: false, error: "No matching person found in Apollo" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const jobTitle = person.title || null;
    const photoUrl = person.photo_url || null;
    const city = person.city || "";
    const state = person.state || "";
    const country = person.country || "";
    const locationParts = [city, state, country].filter(Boolean);
    const location = locationParts.join(", ") || null;
    const linkedin = person.linkedin_url || linkedinUrl || null;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const profileUpdate: Record<string, unknown> = {
      job_title: jobTitle,
      photo_url: photoUrl,
      location: location,
      linkedin_url: linkedin,
      enriched_at: new Date().toISOString(),
    };

    const { error: updateError } = await supabase
      .from("profiles")
      .update(profileUpdate)
      .eq("id", profileId);

    if (updateError) {
      throw new Error(`Database update failed: ${updateError.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: { jobTitle, photoUrl, location, linkedinUrl: linkedin },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Apollo enrichment error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

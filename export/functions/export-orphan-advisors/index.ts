import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, job_title, city, state, linkedin_url, phone")
      .eq("contact_type", "wealth_advisor")
      .or("state.is.null,state.eq.")
      .is("firm_id", null)
      .order("full_name");

    if (error) throw error;

    const escape = (v: string | null) => {
      if (!v) return "";
      if (v.includes(",") || v.includes('"') || v.includes("\n")) {
        return `"${v.replace(/"/g, '""')}"`;
      }
      return v;
    };

    let csv = "profile_id,full_name,email,job_title,city,state,linkedin_url,phone,company_guess\n";
    for (const r of data || []) {
      // Guess company from email domain
      const domain = r.email?.split("@")[1] || "";
      const company = domain.replace(/\.(com|net|org|co|io|us|biz)$/i, "").replace(/\./g, " ");
      csv += [r.id, r.full_name, r.email, r.job_title, r.city, r.state, r.linkedin_url, r.phone, company].map(v => escape(v as string)).join(",") + "\n";
    }

    return new Response(csv, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/csv",
        "Content-Disposition": "attachment; filename=orphan-advisors-no-firm.csv",
      },
    });
  } catch (e) {
    console.error("Error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

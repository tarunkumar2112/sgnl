import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("full_name, email, job_title, phone, city, state, linkedin_url, crd, firm_id, firms:firm_id(name, crd)")
      .eq("contact_type", "family_office")
      .order("full_name", { ascending: true })
      .limit(1000);

    if (error) throw error;

    const escCsv = (val: string | null | undefined) => {
      if (!val) return "";
      const s = String(val);
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const header = "full_name,email,job_title,phone,city,state,linkedin_url,crd,firm_name,firm_crd";
    const rows = (profiles || []).map((p: any) => {
      const firm = p.firms;
      return [
        escCsv(p.full_name),
        escCsv(p.email),
        escCsv(p.job_title),
        escCsv(p.phone),
        escCsv(p.city),
        escCsv(p.state),
        escCsv(p.linkedin_url),
        escCsv(p.crd),
        escCsv(firm?.name),
        escCsv(firm?.crd),
      ].join(",");
    });

    const csv = [header, ...rows].join("\n");

    return new Response(csv, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="direct-clients-export.csv"',
      },
    });
  } catch (err) {
    console.error("export-direct-clients error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

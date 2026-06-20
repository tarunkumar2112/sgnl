import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Known firm HQ states (manually verified well-known firms)
const KNOWN_STATES: Record<string, string> = {
  "Creative Planning": "KS",
  "Brighton Jones": "WA",
  "Churchill Management": "CA",
  "Deutsche Bank Wealth Mgmt": "NY",
  "Fisher Investments": "WA",
  "HighTower Advisors": "IL",
  "LPL FINANCIAL LLC": "CA",
  "Mercer Advisors": "CO",
  "NewEdge Wealth": "NY",
  "Aspiriant": "CA",
  "Evoke Advisors": "CA",
  "Certuity": "NY",
  "NorthRock Partners": "MN",
  "Acropolis Investment Mgmt": "MO",
  "Align Impact": "CA",
  "Abacus Wealth Partners": "CA",
  "Corient": "FL",
  "BTIG, LLC": "NY",
  "SignatureFD": "GA",
  "Sequoia Financial Group": "OH",
  "Fairport Wealth": "OH",
  "Modera Wealth Mgmt": "CT",
  "Perigon Wealth": "CA",
  "Root Financial Partners": "TX",
  "Sand Hill Global": "CA",
  "Pillar Wealth": "CA",
  "Hemisphere Wealth": "FL",
  "AdvisorHub": "NY",
  "Novare Capital Management": "GA",
  "Sage Mountain Advisors": "VT",
  "Greenspring Advisors LLC": "MD",
  "Kendall Capital Management": "MD",
  "Galileo Financial Advisors": "CT",
  "Arrow Investment Advisors": "CA",
  "Aegis Wealth Partners": "CA",
  "Berman McAleer": "MD",
  "CASTLEVIEW PARTNERS LLC": "NJ",
  "blackdiamond wealth management llc": "NY",
  "Hanlon Investment Management": "NJ",
  "Manhattan Wealth Management": "NY",
  "Marshall Financial Group": "CA",
  "Fernau LeBlanc Investment Partners": "TX",
  "Heritage Investors": "TN",
  "Kelly Wealth Management": "CA",
  "Lynx Investment Advisory": "FL",
  "Keystone Global Partners LLC": "NJ",
  "Compton Financial Group": "OH",
  "Cornerstone Advisory LLC": "FL",
  "FSA Wealth Partners": "TX",
  "Money Concepts Advisory": "FL",
  "Perennial Advisors LLC": "TX",
  "RMR Wealth Management LLC": "TX",
  "Strategic Wealth Management Group": "TX",
  "Veritas Wealth Partners LLC": "VA",
  "WBH Advisory Inc": "TX",
  "Winthrop Capital Management LLC": "IN",
  "Parker Financial (Est)": "TX",
  "PARTNERSHIP WEALTH MANAGEMENT": "TX",
  "Coldstream Wealth": "WA",
  "ALFA8": "FL",
  "CORE CAPITAL MANAGEMENT, LLC": "DC",
  "D. CRAIG MCKENNA ADVISORS, INC.": "CA",
  "DFPG INVESTMENTS, LLC": "UT",
  "Digital Management, LLC (DMI)": "VA",
  "FSP": "GA",
  "Colony Family Offices": "FL",
  "Perspective Wealth Management": "TX",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: firms, error: fetchErr } = await supabase
      .from("firms")
      .select("id, name, crd, website, city")
      .or("state.is.null,state.eq.")
      .limit(200);

    if (fetchErr) throw fetchErr;
    if (!firms || firms.length === 0) {
      return new Response(JSON.stringify({ message: "No firms with blank states", updated: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Found ${firms.length} firms with blank states`);

    let updated = 0;
    const updates: Array<{ name: string; state: string }> = [];

    for (const firm of firms) {
      // Check known states (case-insensitive match)
      const match = Object.entries(KNOWN_STATES).find(
        ([key]) => key.toLowerCase() === firm.name.toLowerCase()
      );
      if (!match) continue;

      const state = match[1];
      const { error: updateErr } = await supabase
        .from("firms")
        .update({ state })
        .eq("id", firm.id);

      if (!updateErr) {
        updated++;
        updates.push({ name: firm.name, state });

        // Backfill advisors
        const { data: advisors } = await supabase
          .from("profiles")
          .select("id")
          .eq("firm_id", firm.id)
          .or("state.is.null,state.eq.");

        if (advisors) {
          for (const a of advisors) {
            await supabase.from("profiles").update({ state }).eq("id", a.id);
          }
        }
      }
    }

    console.log(`Updated ${updated} firms`);

    return new Response(JSON.stringify({ firms_found: firms.length, firms_updated: updated, updates }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

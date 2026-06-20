import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import FundReport from "./FundReport";

export default function ShareReport() {
  const { token } = useParams<{ token: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["share-link", token],
    queryFn: async () => {
      // Look up share link
      const { data: link, error: linkError } = await supabase
        .from("fund_update_share_links")
        .select("*, fund_update_deliveries!inner(fund_report_id)")
        .eq("token", token!)
        .single();

      if (linkError || !link) throw new Error("Invalid share link");

      // Check expiry
      if (new Date(link.expires_at) < new Date()) {
        throw new Error("This share link has expired");
      }

      // Fetch the fund report
      const fundReportId = (link as any).fund_update_deliveries?.fund_report_id;
      const { data: fund, error: fundError } = await supabase
        .from("fund_reports")
        .select("*")
        .eq("id", fundReportId)
        .single();

      if (fundError || !fund) throw new Error("Fund report not found");

      return fund;
    },
    enabled: !!token,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f1729]">
        <Loader2 className="w-8 h-8 animate-spin text-white/40" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f1729]">
        <div className="text-center">
          <h1 className="text-2xl font-light text-white mb-2">Access Denied</h1>
          <p className="text-white/50">{(error as Error).message}</p>
        </div>
      </div>
    );
  }

  // Reuse the FundReport page — slug is already available from data
  if (data) {
    return <FundReportView fund={data} />;
  }

  return null;
}

// Inline fund report view for share links (same layout as FundReport)
function FundReportView({ fund }: { fund: any }) {
  const metrics = [
    { label: "Strategy AUM", value: fund.strategy_aum || "—" },
    { label: "Inception", value: fund.inception || "—" },
    { label: "Minimum Investment", value: fund.minimum || "—" },
    { label: "Annualized ITD", value: fund.annualized_itd ? `+${Number(fund.annualized_itd).toFixed(1)}%` : "—" },
  ];

  return (
    <div className="min-h-screen bg-[#0f1729] text-white">
      <header className="border-b border-white/10">
        <div className="max-w-5xl mx-auto px-8 py-6 flex items-center justify-between">
          <span className="text-[11px] tracking-[2.5px] uppercase font-medium text-white/60">Signl IR</span>
          <span className="text-[10px] tracking-[1px] uppercase text-white/30">Shared Report</span>
        </div>
      </header>
      <div className="max-w-5xl mx-auto px-8 py-16">
        <h1 className="text-4xl font-light tracking-tight mb-2">{fund.display_name}</h1>
        {fund.subtitle && <p className="text-lg text-white/50 font-light">{fund.subtitle}</p>}
      </div>
      <div className="max-w-5xl mx-auto px-8 pb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10 rounded-lg overflow-hidden">
          {metrics.map((m) => (
            <div key={m.label} className="bg-[#162038] p-6">
              <span className="text-[10px] uppercase tracking-wider text-white/40 font-medium block mb-2">{m.label}</span>
              <span className="text-xl font-semibold text-white">{m.value}</span>
            </div>
          ))}
        </div>
      </div>
      {fund.audio_url && (
        <div className="max-w-5xl mx-auto px-8 pb-12">
          <div className="bg-[#162038] rounded-lg p-6 border border-white/10">
            <h3 className="text-sm font-medium text-white/70 mb-3 uppercase tracking-wider">
              Audio Briefing {fund.audio_duration && `(${fund.audio_duration})`}
            </h3>
            <audio controls className="w-full" src={fund.audio_url} />
          </div>
        </div>
      )}
      <div className="max-w-5xl mx-auto px-8 py-12 border-t border-white/10">
        <p className="text-[9px] uppercase tracking-wider text-white/20 font-semibold mb-4">Important Disclosures</p>
        <div className="space-y-2 text-[11px] text-white/25 leading-relaxed">
          <p>This communication is provided for informational purposes only and does not constitute investment advice.</p>
          <p>Past performance is not indicative of future results.</p>
          <p>Signl IR is an SEC-registered investment adviser (RIA).</p>
        </div>
      </div>
      <footer className="border-t border-white/5 py-6">
        <div className="max-w-5xl mx-auto px-8">
          <p className="text-[10px] text-white/15">&copy; {new Date().getFullYear()} Signl IR</p>
        </div>
      </footer>
    </div>
  );
}

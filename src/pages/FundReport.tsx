import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, TrendingUp, DollarSign, Calendar, Wallet } from "lucide-react";

export default function FundReport() {
  const { slug } = useParams<{ slug: string }>();

  const { data: fund, isLoading, error } = useQuery({
    queryKey: ["fund-report", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fund_reports")
        .select("*")
        .eq("slug", slug!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f1729]">
        <Loader2 className="w-8 h-8 animate-spin text-white/40" />
      </div>
    );
  }

  if (error || !fund) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f1729]">
        <div className="text-center">
          <h1 className="text-2xl font-light text-white mb-2">Report Not Found</h1>
          <p className="text-white/50">The fund report you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const metrics = [
    { label: "Strategy AUM", value: fund.strategy_aum || "—", icon: DollarSign },
    { label: "Inception", value: fund.inception || "—", icon: Calendar },
    { label: "Minimum Investment", value: fund.minimum || "—", icon: Wallet },
    { label: "Annualized ITD", value: fund.annualized_itd ? `+${Number(fund.annualized_itd).toFixed(1)}%` : "—", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-[#0f1729] text-white">
      {/* Header */}
      <header className="border-b border-white/10">
        <div className="max-w-5xl mx-auto px-8 py-6 flex items-center justify-between">
          <span className="text-[11px] tracking-[2.5px] uppercase font-medium text-white/60">
            Signl IR
          </span>
          <span className="text-[10px] tracking-[1px] uppercase text-white/30">
            Fund Report
          </span>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-8 py-16">
        <h1 className="text-4xl font-light tracking-tight mb-2">{fund.display_name}</h1>
        {fund.subtitle && (
          <p className="text-lg text-white/50 font-light">{fund.subtitle}</p>
        )}
      </div>

      {/* Metrics */}
      <div className="max-w-5xl mx-auto px-8 pb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10 rounded-lg overflow-hidden">
          {metrics.map((m) => (
            <div key={m.label} className="bg-[#162038] p-6">
              <div className="flex items-center gap-2 mb-2">
                <m.icon className="w-3.5 h-3.5 text-white/30" />
                <span className="text-[10px] uppercase tracking-wider text-white/40 font-medium">
                  {m.label}
                </span>
              </div>
              <span className="text-xl font-semibold text-white">{m.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Audio briefing */}
      {fund.audio_url && (
        <div className="max-w-5xl mx-auto px-8 pb-12">
          <div className="bg-[#162038] rounded-lg p-6 border border-white/10">
            <h3 className="text-sm font-medium text-white/70 mb-3 uppercase tracking-wider">
              Audio Briefing {fund.audio_duration && `(${fund.audio_duration})`}
            </h3>
            <audio controls className="w-full" src={fund.audio_url}>
              Your browser does not support the audio element.
            </audio>
          </div>
        </div>
      )}

      {/* Disclaimers */}
      <div className="max-w-5xl mx-auto px-8 py-12 border-t border-white/10">
        <p className="text-[9px] uppercase tracking-wider text-white/20 font-semibold mb-4">
          Important Disclosures
        </p>
        <div className="space-y-2 text-[11px] text-white/25 leading-relaxed">
          <p>This communication is provided for informational and reporting purposes only and does not constitute investment advice or a recommendation to buy or sell any security.</p>
          <p>Past performance is not indicative of future results. Investments in private funds are speculative, illiquid, and involve a high degree of risk, including the potential loss of all invested capital.</p>
          <p>Performance information, if shown, is presented net of fees and expenses unless otherwise indicated and may reflect unaudited data.</p>
          <p>Signl IR is an SEC-registered investment adviser (RIA). Registration does not imply any level of skill or training.</p>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6">
        <div className="max-w-5xl mx-auto px-8">
          <p className="text-[10px] text-white/15">&copy; {new Date().getFullYear()} Signl IR · All rights reserved</p>
        </div>
      </footer>
    </div>
  );
}

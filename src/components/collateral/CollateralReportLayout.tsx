import { ReactNode } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import sgnlLogo from "@/assets/sgnl-logo-lockup.png.asset.json";

interface Stat {
  label: string;
  value: string;
}

interface CollateralReportLayoutProps {
  title: string;
  subtitle?: string;
  date?: string;
  stats?: Stat[];
  children: ReactNode;
  brandName?: string;
  hideBranding?: boolean;
}

export function CollateralReportLayout({
  title,
  subtitle,
  date,
  stats,
  children,
  brandName,
  hideBranding,
}: CollateralReportLayoutProps) {
  const handleExportPDF = () => window.print();
  const showKpcBrand = !hideBranding;
  const displayName = brandName || "Signl IR Platform";

  return (
    <div className="min-h-screen bg-white print:bg-white">
      {/* ── Top bar ── */}
      <div className="print:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showKpcBrand && <img src={sgnlLogo.url} alt="Signl IR" className="h-10 object-contain" />}
          <span className="text-sm font-semibold tracking-wide text-slate-800">{displayName}</span>
          <span className="text-xs font-medium tracking-widest uppercase text-slate-400 ml-2">
            Confidential
          </span>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2">
          <Download className="w-3.5 h-3.5" /> Export PDF
        </Button>
      </div>

      {/* ── Hero band ── */}
      <div
        className="px-6 pt-8 pb-14 md:pt-10 md:pb-20"
        style={{
          background: "linear-gradient(135deg, #0f1729 0%, #1B2C50 50%, #3378BD 100%)",
        }}
      >
        <div className="max-w-5xl mx-auto">
          {showKpcBrand && (
            <div className="flex items-center gap-4 mb-10">
              <div className="bg-white rounded-lg p-2">
                <img src={sgnlLogo.url} alt="Signl IR" className="h-14 object-contain" />
              </div>
              <div>
                <span className="text-xl font-bold text-white tracking-wide block">{displayName}</span>
              </div>
            </div>
          )}
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 text-lg text-blue-200/80 max-w-2xl">{subtitle}</p>
          )}
          {date && (
            <p className="mt-4 text-xs tracking-widest uppercase text-blue-300/60">
              {date}
            </p>
          )}
        </div>
      </div>

      {/* ── Stats row ── */}
      {stats && stats.length > 0 && (
        <div className="border-b border-slate-200 bg-slate-50 print:bg-white">
          <div className="max-w-5xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-slate-900">{s.value}</div>
                <div className="text-xs uppercase tracking-wider text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Content area ── */}
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-10 text-slate-700 leading-relaxed">
        {children}
      </div>

      {/* ── Disclaimers ── */}
      <div className="border-t border-slate-200 bg-slate-50 print:bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Important Disclosures
          </h3>
          <div className="text-[10px] leading-relaxed text-slate-400 space-y-2">
            <p>
              This document is provided for informational purposes only and does not constitute an offer to sell,
              a solicitation of an offer to buy, or a recommendation for any security or investment product.
              Nothing herein should be construed as investment, legal, tax, or financial advice.
            </p>
            <p>
              Past performance is not indicative of future results. Investments in private funds involve a high
              degree of risk, including the potential loss of the entire investment. Private fund interests are
              illiquid and there is no secondary market or guarantee that one will develop.
            </p>
            <p>
              Signl IR is a division of Signl Group LLC, a SEC-registered investment adviser. Registration
              with the SEC does not imply a certain level of skill or training. The information contained herein
              has been obtained from sources believed to be reliable but is not guaranteed as to its accuracy or
              completeness.
            </p>
            <p>
              This material is confidential and intended solely for the use of the individual or entity to whom
              it is addressed. Any unauthorized review, use, disclosure, or distribution is prohibited. If you
              are not the intended recipient, please contact the sender and destroy all copies.
            </p>
            <p>
              Investors should carefully review the applicable fund's Private Placement Memorandum (PPM),
              Limited Partnership Agreement (LPA), and subscription documents before making an investment
              decision. All investments are subject to the terms and conditions set forth in such documents.
            </p>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <div className="border-t border-slate-300 bg-white print:bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex flex-col items-center gap-1">
          {showKpcBrand && (
            <p className="text-xl font-bold italic text-slate-800 tracking-wide mb-2">Smart Investments, Made Simple.</p>
          )}
          <div className="flex items-center justify-between w-full">
            <p className="text-[10px] text-slate-400">
              © {new Date().getFullYear()} {displayName}. All rights reserved.
            </p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">
              Confidential — For Authorized Recipients Only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer } from "lucide-react";

const lifecycle = [
  {
    title: "Assignment",
    when: "Site Identified",
    body: "A national retailer (e.g., Cenex) assigns XBR a target location off a specific highway exit.",
  },
  {
    title: "Acquisition",
    when: "Day 0",
    body: "XBR acquires the property, locking in prime real estate in a high-growth corridor.",
    note: "Investor loan funds the site.",
  },
  {
    title: "Improvement",
    when: "0–6 Months",
    body: "Permitting, engineering, grading and licensing deliver a fully entitled, turnkey site.",
  },
  {
    title: "Refinance",
    when: "6–12 Months",
    body: "Tenant signs the long-term lease and builds; XBR refinances and recycles capital.",
    note: "15% interest paid; principal or roll-forward.",
  },
  {
    title: "Lease",
    when: "12–24 Months",
    body: "Certificate of occupancy issued and store opens; lease payments commence.",
    note: "Cash-flow share begins.",
  },
];

const sample = [
  { v: "$10,000,000", l: "secured loan", b: "Fully allocated to hard real estate and site development—tangible, asset-backed security." },
  { v: "1–3 yr", l: "flexible term", b: "$1.5M cash interest per year, with the option to withdraw principal after Year 1 or Year 2." },
  { v: "$4,500,000", l: "interest earned", b: "Over a full three-year term—a 45% fixed return, before any portfolio upside." },
  { v: "$500,000+", l: "annual annuity*", b: "Projected lifetime cash-flow share once leases stabilize, per $10M invested." },
];

const tenants = [
  { name: "Cenex", tag: "First Tenant", body: "CHS Inc.'s Fortune 500 energy brand; 1,300+ sites. Partnered with XBR to enter NC with 50+ locations." },
  { name: "Wawa", body: "1,000+ East Coast stores; 15 new North Carolina locations planned as part of statewide expansion." },
  { name: "Sheetz", body: "700+ Mid-Atlantic stores; expanding in NC, with Wilmington underway and 100 sites planned." },
  { name: "Dash In · Royal Farms", body: "Fast-growing Mid-Atlantic c-store brands extending into the Carolinas pipeline." },
];

const leaders = [
  { role: "Chief Executive Officer", name: "Dallas Salazar", bio: "Austin-based advisory founder specializing in lifecycle management through IPO. Energy & commodity portfolio with exits incl. Comstock, Eclipse, Southwestern Energy, Atlas Lithium." },
  { role: "Chief Financial Officer", name: "David Fair", bio: "Co-Founder & Partner, Constellation Capital Group. Led M&A roll-ups across industries; deep fuel-retail and multi-unit retail experience (Corner Capital, Auspex Capital)." },
  { role: "Chief Operating Officer", name: "J. Robert Friedman", bio: "35+ year real estate executive; Director of Development, BFT Family Office. Ran a 5M sq ft portfolio at Lowe Enterprises and ground-up I-95 corridor developments." },
];

const SectionLabel = ({ num, left, right }: { num: string; left: string; right: string }) => (
  <div className="flex items-end justify-between border-b border-primary/20 pb-2 mb-6">
    <div className="flex items-baseline gap-3">
      <span className="text-[10px] font-mono text-muted-foreground tabular-nums">{num}</span>
      <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-primary">{left}</span>
    </div>
    <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-muted-foreground">{right}</div>
  </div>
);

const NUM_STYLE: React.CSSProperties = { fontFamily: "Georgia, 'Times New Roman', serif", fontVariantNumeric: "tabular-nums lining-nums" };

const XBRSummary2 = () => {
  useEffect(() => {
    document.title = "XBR Ventures · One-Pager | Signl";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "XBR Ventures one-page investment summary — $10M secured loan, 15% coupon, 25% perpetual FCF share, Carolinas ground-lease portfolio.");
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Top nav */}
      <div className="border-b border-border bg-card print:hidden">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/collateral">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Collateral
            </Link>
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print / Save PDF
          </Button>
        </div>
      </div>

      <div className="bg-muted/40 py-8 print:py-0 print:bg-white">
        <article
          className="mx-auto bg-[hsl(220_14%_97%)] shadow-lg print:shadow-none"
          style={{ maxWidth: "1100px" }}
        >
          {/* Running marker */}
          <div className="flex items-center justify-between px-12 pt-5 pb-3 text-[9px] font-semibold tracking-[0.22em] uppercase text-muted-foreground">
            <span>Strictly Private &amp; Confidential</span>
            <span>XBR Ventures · One-Pager</span>
            <span>October 2025</span>
          </div>

          {/* Header */}
          <header className="bg-primary text-primary-foreground px-12 pt-7 pb-8 border-b-2 border-gold">
            <div className="flex items-start justify-between">
              <div className="text-[11px] font-semibold tracking-[0.28em] uppercase text-primary-foreground/70">
                Exclusive Opportunity · Capital Circle Friends &amp; Family
              </div>
              <div className="flex items-center gap-3 text-right">
                <div className="h-8 w-8 rounded-full border border-primary-foreground/50 flex items-center justify-center text-[10px]">
                  ◎
                </div>
                <div className="text-[10px] font-semibold tracking-[0.22em] uppercase leading-tight">
                  Capital Circle<br />Ventures
                </div>
              </div>
            </div>
            <h1 className="mt-5 text-4xl md:text-5xl tracking-tight font-light" style={NUM_STYLE}>
              XBR Ventures
            </h1>
            <div className="mt-5 border-t border-primary-foreground/25 pt-3 text-[11px] font-semibold tracking-[0.28em] uppercase text-primary-foreground/80">
              Short-Term Loan &nbsp;|&nbsp; $10M Allocation &nbsp;|&nbsp; October 2025
            </div>
          </header>

          {/* Lede + stat trio */}
          <section className="px-12 py-10 grid grid-cols-12 gap-8 border-b border-primary/10">
            <div className="col-span-12 md:col-span-7">
              <p
                className="text-2xl md:text-3xl text-foreground leading-snug font-light"
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
              >
                A real-estate-backed loan that pairs fixed yield with perpetual participation in long-term fuel-retail lease cash flows.
              </p>
              <p className="mt-5 text-sm text-muted-foreground leading-relaxed max-w-xl">
                XBR and Capital Circle are developing a portfolio of 30+ ground-lease sites across the Carolinas—securing prime corridors for national fuel &amp; convenience retailers under long-term triple-net leases.
              </p>
            </div>
            <div className="col-span-12 md:col-span-5 border-t border-b border-primary/20 divide-y divide-primary/15">
              {[
                { v: "15%", l: "Fixed Annual Interest · 1–3 yr Term" },
                { v: "25%", l: "Of Free Cash Flows on Leases · In Perpetuity¹" },
                { v: "$10M", l: "Allocation · Fully Asset-Backed" },
              ].map((s) => (
                <div key={s.l} className="flex items-baseline justify-between py-3">
                  <div className="text-4xl font-light tracking-tight text-foreground" style={NUM_STYLE}>
                    {s.v}
                  </div>
                  <div className="text-[10px] font-semibold tracking-[0.18em] uppercase leading-snug text-muted-foreground text-right max-w-[60%]">
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* How it works */}
          <section className="px-12 py-10">
            <SectionLabel num="I." left="How It Works" right="Investment Horizon" />
            <div className="grid grid-cols-5 gap-6 relative">
              <div className="absolute top-[3px] left-2 right-2 h-px bg-primary/25" />
              {lifecycle.map((s, i) => (
                <div key={s.title} className="relative">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary mb-4" />
                  <div className="text-[10px] font-mono text-muted-foreground tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="text-xl font-light text-foreground mt-1" style={{ ...NUM_STYLE, fontStyle: "italic" }}>
                    {s.title}
                  </div>
                  <div className="text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground mt-1">
                    {s.when}
                  </div>
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{s.body}</p>
                  {s.note && (
                    <p className="text-xs font-semibold text-primary mt-3 leading-relaxed">{s.note}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Sample investment */}
          <section className="px-12 py-10">
            <SectionLabel num="II." left="Sample Investment" right="$10M · Illustrative¹" />
            <div className="grid grid-cols-4 gap-8 divide-x divide-primary/15">
              {sample.map((s, i) => (
                <div key={s.l} className={i === 0 ? "" : "pl-8"}>
                  <div className="text-3xl font-light tracking-tight text-foreground" style={NUM_STYLE}>
                    {s.v}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1 italic" style={NUM_STYLE}>
                    {s.l}
                  </div>
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{s.b}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[10px] text-muted-foreground leading-relaxed">
              Source: XBR Ventures management projections. Figures are illustrative and not guaranteed; see Disclosures.
            </p>
          </section>

          {/* Retail partners */}
          <section className="px-12 py-10">
            <SectionLabel num="III." left="Retail Partners & Market" right="Triple-Net Tenants" />
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-12 md:col-span-9 grid grid-cols-2 gap-x-10 gap-y-6">
                {tenants.map((t) => (
                  <div key={t.name}>
                    <div className="flex items-center gap-3">
                      <div className="text-xl font-light text-foreground" style={NUM_STYLE}>
                        {t.name}
                      </div>
                      {t.tag && (
                        <span className="text-[9px] font-semibold tracking-[0.18em] uppercase border border-primary/30 text-primary px-2 py-0.5">
                          {t.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-foreground/85 mt-2 leading-relaxed">{t.body}</p>
                  </div>
                ))}
              </div>
              <aside className="col-span-12 md:col-span-3 bg-primary text-primary-foreground p-5">
                <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-primary-foreground/70">
                  Focus Market
                </div>
                <div className="mt-4 text-3xl font-light leading-tight" style={NUM_STYLE}>
                  North &amp; South Carolina
                </div>
                <p className="text-xs text-primary-foreground/85 mt-4 leading-relaxed">
                  Two of the fastest-growing U.S. markets. Access to a 100+ site pipeline over three years.
                </p>
              </aside>
            </div>
          </section>

          {/* Leadership */}
          <section className="px-12 py-10">
            <SectionLabel num="IV." left="Leadership" right="XBR Ventures" />
            <div className="grid grid-cols-3 gap-8">
              {leaders.map((l) => (
                <div key={l.name}>
                  <div className="text-sm italic text-muted-foreground" style={NUM_STYLE}>
                    {l.role}
                  </div>
                  <div className="text-2xl font-light text-foreground mt-1" style={NUM_STYLE}>
                    {l.name}
                  </div>
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{l.bio}</p>
                </div>
              ))}
            </div>
          </section>

          {/* V. Appendix */}
          <section className="px-12 py-10 border-t-2 border-gold">
            <SectionLabel num="V." left="Appendix" right="Legal & Disclosure Notes" />

            <div className="border-t border-b border-primary/20 divide-y divide-primary/10">
              {[
                ["A. Sources & Methodology", "Quantitative figures are derived from XBR Ventures management projections as of October 2025, including site-level pro formas, tenant lease term sheets, and Capital Circle Ventures underwriting analysis. Retailer expansion figures (store counts, planned openings) are sourced from publicly available company disclosures. Illustrative cash flows assume staggered tranche deployment across the 30+ site Carolinas pipeline; see Section II — Sample Investment."],
                ["B. Confidentiality", "This document, including all data, projections, and analysis contained herein, is strictly private and confidential. It is delivered solely to the named recipient for the purpose of evaluating a potential investment in XBR Ventures and may not be reproduced, distributed, forwarded, or disclosed, in whole or in part, to any other person without the prior written consent of Capital Circle Ventures, LLC."],
                ["C. No Offer of Securities", "This communication does not constitute an offer to sell, or a solicitation of an offer to buy, any security. Any offer or sale of securities will be made only pursuant to definitive Offering Materials prepared by XBR Ventures and in accordance with applicable U.S. federal and state securities laws. In the event of any conflict between this document and the Offering Materials, the Offering Materials shall govern."],
                ["D. Forward-Looking Statements", "Statements regarding projected returns, lease pace, tranche timing, perpetual annuity figures, and pipeline build-out are forward-looking and based on management assumptions believed to be reasonable as of the date hereof. Actual results may differ materially. Recipients should not place undue reliance on such statements, which speak only as of their date. Neither XBR nor Capital Circle undertakes any obligation to update forward-looking statements to reflect subsequent events."],
                ["E. Eligibility & Transfer Restrictions", "The securities described herein will be offered only to \"accredited investors\" as defined in Rule 501(a) of Regulation D under the U.S. Securities Act of 1933 (the \"Securities Act\"). The securities have not been and will not be registered under the Securities Act or any state securities laws, are subject to substantial transfer restrictions, and may not be resold absent registration or an available exemption. There is no public market for the securities and none is expected to develop."],
                ["F. Conflicts of Interest", "Capital Circle Ventures, LLC has been engaged by XBR Ventures to provide consulting and marketing services in connection with this offering and may receive compensation in cash, equity, or both. Capital Circle and/or its principals may hold or acquire equity interests in XBR Ventures. Recipients should consider these relationships as material conflicts of interest when evaluating any information contained herein."],
                ["G. Tax & Legal Considerations", "Nothing in this document constitutes tax, legal, accounting, or investment advice. The tax, legal, and regulatory consequences of an investment in XBR will vary based on the investor's individual circumstances. Each prospective investor should consult its own independent legal, tax, and financial advisors before making any investment decision."],
                ["H. Risk of Loss", "An investment in XBR Ventures is speculative and involves a high degree of risk, including the possible loss of the entire investment. Risks include, but are not limited to, construction and entitlement delays, tenant credit, refinancing risk, interest-rate and macroeconomic conditions, geographic and sector concentration, illiquidity, key-person dependence, and conflicts of interest. Past performance is not indicative of future results."],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-12 gap-6 py-4">
                  <div className="col-span-4 text-sm font-light italic text-foreground self-start" style={NUM_STYLE}>
                    {k}
                  </div>
                  <p className="col-span-8 text-xs text-foreground/85 leading-relaxed">{v}</p>
                </div>
              ))}
            </div>

            <p className="mt-6 text-[10px] text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Exhibit source.</strong> All exhibits (Sections I–IV): XBR Ventures management projections, October 2025; Capital Circle Ventures underwriting analysis; public company disclosures (Cenex/CHS Inc., Sheetz, Wawa, Dash In, Royal Farms). Figures are illustrative and not guaranteed.
            </p>
          </section>

          {/* Disclaimer */}
          <footer className="px-12 pt-6 pb-10 border-t border-primary/10">
            <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-muted-foreground mb-3">
              Important Disclosures
            </div>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Accredited investors only.</strong> This document is prepared by Capital Circle Ventures, LLC and is strictly private &amp; confidential. It is for informational purposes only and does <strong>not</strong> constitute an offer to sell or a solicitation to buy any security; any offering will be made solely through definitive offering materials. The securities are not registered under the Securities Act of 1933 and are subject to transfer restrictions and an indefinite holding period. Figures marked ¹ and all projections are <strong>illustrative, hypothetical, and not guaranteed</strong>; actual results may vary materially based on expenses, lease performance, and economic factors. An investment in XBR is speculative and involves a high degree of risk, including possible loss of the entire investment. Capital Circle is engaged by XBR for consulting/marketing services, may receive cash or equity compensation, and may hold equity in XBR—creating a conflict of interest. Recipients should consult their own legal, tax, and financial advisors. Past performance is not indicative of future results.
            </p>
            <div className="mt-6 flex items-center justify-between text-[9px] font-semibold tracking-[0.22em] uppercase text-muted-foreground border-t border-primary/10 pt-3">
              <span>Capital Circle Ventures</span>
              <span>Strictly Private &amp; Confidential</span>
              <span>October 2025</span>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default XBRSummary2;

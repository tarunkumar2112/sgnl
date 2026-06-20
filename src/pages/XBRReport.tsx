import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer, FileText } from "lucide-react";

const tenants = [
  {
    name: "Cenex",
    tag: "Lead Tenant",
    detail:
      "Energy brand of CHS Inc. (Fortune 500), America's largest cooperative refiner. 1,300+ fuel retail locations. Lead tenant entering North Carolina with 50+ planned sites alongside XBR.",
  },
  {
    name: "Sheetz",
    detail:
      "700+ convenience and fuel stations across the Mid-Atlantic. Aggressively expanding in North Carolina with new Wilmington locations and plans for 100+ additional sites statewide.",
  },
  {
    name: "Wawa",
    detail:
      "1,000+ convenience stores and fuel stations across the East Coast. Announced 15 new North Carolina locations in 2025 as part of a broader statewide expansion.",
  },
  {
    name: "Dash In",
    detail:
      "55+ locations across the Mid-Atlantic. Entering North Carolina with a new Charlotte store, marking its fourth state of operation.",
  },
  {
    name: "Royal Farms",
    detail:
      "Family-owned convenience and fuel retailer with 280+ stores across the Mid-Atlantic; active site selection in the Carolinas growth corridor.",
  },
];

const lifecycle = [
  {
    step: "01",
    title: "Assignment",
    window: "T-0",
    body:
      "A national fuel retailer (e.g., Cenex) defines precise site criteria—\"off I-85 Exit 22, within a quarter mile\"—and assigns XBR to source and deliver the location.",
  },
  {
    step: "02",
    title: "Acquisition",
    window: "T-0",
    body:
      "XBR secures the parcel quickly, locking control of prime real estate in a high-growth corridor. Investor loan funds the acquisition and improvement of the site.",
    callout: "Investor capital deployed",
  },
  {
    step: "03",
    title: "Improvement",
    window: "0–6 months",
    body:
      "Ground preparation and entitlement: permitting, engineering, site grading, and licensing. Land delivered fully entitled and turnkey for the retailer's vertical construction.",
  },
  {
    step: "04",
    title: "Refinance",
    window: "6–12 months",
    body:
      "Retailer executes the long-term lease and begins building. XBR refinances the property, recycling capital and locking in permanent financing.",
    callout: "15% coupon paid · principal recycle option",
  },
  {
    step: "05",
    title: "Lease",
    window: "12–24 months",
    body:
      "Tenant receives certificate of occupancy and opens for business. Lease payments commence; investor begins receiving 25% of free cash flows in perpetuity.",
    callout: "Perpetual FCF share begins",
  },
];

const cashflows = [
  { y: "Y1", interest: 1.5, fcf: 0 },
  { y: "Y2", interest: 1.5, fcf: 0.15 },
  { y: "Y3", interest: 1.5, fcf: 0.3 },
  { y: "Y4", interest: 0, fcf: 0.4 },
  { y: "Y5", interest: 0, fcf: 0.41 },
  { y: "Y6", interest: 0, fcf: 0.43 },
  { y: "Y7", interest: 0, fcf: 0.44 },
  { y: "Y8", interest: 0, fcf: 0.45 },
  { y: "Y9", interest: 0, fcf: 0.46 },
  { y: "Y10", interest: 0, fcf: 0.47 },
];

const maxBar = 1.5;

const leadership = [
  {
    name: "Dallas Salazar",
    role: "Chief Executive Officer",
    bio: "CEO of an Austin-based consulting firm specializing in lifecycle management through IPO and strategic advisory for publicly traded companies. Diverse portfolio of energy and commodity startups focused on oil & natural gas, helium and CO₂ extraction, and large-scale carbon sequestration.",
    exits: ["Comstock Resources", "Eclipse Resources", "Southwestern Energy", "Atlas Lithium"],
  },
  {
    name: "David Fair",
    role: "Chief Financial Officer",
    bio: "Co-Founder & Partner at Constellation Capital Group, an investment banking firm specializing in deal sourcing, consulting, and buy-side advisory for middle-market private equity firms and strategic acquirers. Proven M&A roll-up track record across multiple industries.",
    exits: ["Corner Capital Partners", "Auspex Capital"],
  },
  {
    name: "J. Robert Friedman",
    role: "Chief Operating Officer",
    bio: "Veteran real estate executive with 35+ years of experience in acquisitions, development, and portfolio management. Director of Development for the BFT Family Office; previously managed a 5M sq ft portfolio at Lowe Enterprises with extensive ground-up development along the I-95 corridor.",
    exits: [],
  },
];

const SERIF = { fontFamily: "Georgia, 'Times New Roman', serif" } as const;
const NUM: React.CSSProperties = { fontFamily: "Georgia, 'Times New Roman', serif", fontVariantNumeric: "tabular-nums lining-nums" };
const TAB: React.CSSProperties = { fontVariantNumeric: "tabular-nums lining-nums" };

const SectionLabel = ({ num, left, right }: { num: string; left: string; right: string }) => (
  <div className="flex items-end justify-between border-b border-primary/20 pb-2 mb-8">
    <div className="flex items-baseline gap-3">
      <span className="text-[10px] font-mono text-muted-foreground tabular-nums">{num}</span>
      <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-primary">{left}</span>
    </div>
    <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-muted-foreground">{right}</div>
  </div>
);

const txnSummary: Array<[string, string]> = [
  ["Issuer", "XBR Ventures, LLC"],
  ["Sponsor", "XBR Ventures · Capital Circle Ventures"],
  ["Instrument", "Senior secured promissory note"],
  ["Use of Proceeds", "Site acquisition, entitlement, and improvement of ground-lease parcels"],
  ["Coupon", "15.00% per annum, fixed; paid in cash at year-end"],
  ["Term", "1–3 years; investor exit option at Year 1 or Year 2"],
  ["Security", "First-priority lien on real property and site improvements"],
  ["Profit Participation", "25% of free cash flows from underlying triple-net leases, in perpetuity¹"],
  ["Geography", "North and South Carolina growth corridors"],
  ["Total Allocation", "$10,000,000 — friends & family round"],
  ["Eligibility", "Accredited investors only (Regulation D, Rule 506(c))"],
  ["Closing", "Rolling, October 2025"],
];

const riskFactors: Array<[string, string]> = [
  ["Construction & entitlement", "Permitting, grading, and site delivery may be delayed by zoning, utility access, weather, or contractor performance, extending the loan term and deferring cash flows."],
  ["Tenant credit", "Lease cash flows depend on the financial condition of national fuel and convenience retailers; tenant defaults, store closures, or format changes could reduce or eliminate the projected 25% FCF share."],
  ["Refinancing", "Year 2/3 refinancing assumes available debt capital at acceptable terms; rising rates or tightened lender criteria could delay principal recycle or repayment."],
  ["Interest rate & macro", "Higher prevailing rates may compress refinance proceeds and pressure lease economics; a recession could slow retailer expansion plans across the Carolinas pipeline."],
  ["Concentration", "The portfolio is geographically concentrated in two states and operationally concentrated in fuel and convenience retail; sector or regional shocks could disproportionately impact returns."],
  ["Illiquidity", "The notes are not registered, are subject to transfer restrictions, and have no secondary market; investors should be prepared to hold to maturity."],
  ["Sponsor & key person", "Performance depends on continued involvement of XBR's senior leadership; loss of key personnel could affect site sourcing and execution."],
  ["Conflicts of interest", "Capital Circle is engaged by XBR and may receive cash or equity compensation and hold equity interests in XBR; investors should consider this conflict when evaluating the offering."],
  ["Projected annuity", "The $500K+ projected annual FCF share is illustrative and based on management assumptions about lease pace, site count, and unit economics; actual results may vary materially."],
];

const XBRReport = () => {
  useEffect(() => {
    document.title = "XBR Ventures · Detailed Investment Report | Signl";
    const meta = document.querySelector('meta[name="description"]');
    if (meta)
      meta.setAttribute(
        "content",
        "Detailed investment report on XBR Ventures: $10M secured loan, 15% coupon, 25% perpetual free cash flow share across Carolina ground-lease portfolio."
      );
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
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" asChild>
              <Link to="/collateral/xbr-summary-2">
                <FileText className="mr-2 h-4 w-4" />
                One-Pager
              </Link>
            </Button>
            <Button size="sm" onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" />
              Print / Save PDF
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-muted/40 py-8 print:py-0 print:bg-white">
        <article
          className="mx-auto bg-[hsl(220_14%_97%)] shadow-lg print:shadow-none"
          style={{ maxWidth: "1100px" }}
        >
          {/* Running confidentiality strip */}
          <div className="flex items-center justify-between px-12 pt-5 pb-3 text-[9px] font-semibold tracking-[0.22em] uppercase text-muted-foreground">
            <span>Strictly Private &amp; Confidential</span>
            <span>XBR Ventures · Detailed Investment Report</span>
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
            <h1 className="mt-5 text-4xl md:text-5xl tracking-tight font-light" style={NUM}>
              XBR Ventures
            </h1>
            <p className="mt-3 text-lg md:text-xl font-light text-primary-foreground/90 max-w-3xl" style={SERIF}>
              Hard asset–backed short-duration bridge financing with perpetual lease upside.
            </p>
            <div className="mt-5 border-t border-primary-foreground/25 pt-3 text-[11px] font-semibold tracking-[0.28em] uppercase text-primary-foreground/80">
              Detailed Investment Report &nbsp;|&nbsp; $10M Allocation &nbsp;|&nbsp; October 2025
            </div>
          </header>

          {/* Lede + stat row */}
          <section className="px-12 py-10 grid grid-cols-12 gap-8 border-b border-primary/10">
            <div className="col-span-12 md:col-span-7">
              <p className="text-2xl md:text-3xl text-foreground leading-snug font-light" style={SERIF}>
                A senior, real-estate-backed loan funding ground-lease site development for national fuel retailers—paired with a perpetual share of long-term triple-net lease income.
              </p>
              <p className="mt-5 text-sm text-muted-foreground leading-relaxed max-w-xl">
                XBR Ventures and Capital Circle are developing a portfolio of 30+ ground-lease sites across the Carolinas, with line of sight to 100+ sites over three years.
              </p>
            </div>
            <div className="col-span-12 md:col-span-5 border-t border-b border-primary/20 divide-y divide-primary/15">
              {[
                { v: "15%", l: "Fixed Annual Interest · Paid in Cash" },
                { v: "25%", l: "Free Cash Flow Share · Perpetual¹" },
                { v: "$10M", l: "Total Allocation · Asset-Backed" },
                { v: "1–3 yr", l: "Term · Exit Option Year 1 / Year 2" },
              ].map((s) => (
                <div key={s.l} className="flex items-baseline justify-between py-3">
                  <div className="text-3xl font-light tracking-tight text-foreground" style={NUM}>
                    {s.v}
                  </div>
                  <div className="text-[10px] font-semibold tracking-[0.18em] uppercase leading-snug text-muted-foreground text-right max-w-[60%]">
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* I. Transaction Summary */}
          <section className="px-12 py-10">
            <SectionLabel num="I." left="Transaction Summary" right="Terms at a Glance" />
            <div className="border-t border-b border-primary/20 divide-y divide-primary/10">
              {txnSummary.map(([k, v]) => (
                <div key={k} className="grid grid-cols-12 gap-6 py-3">
                  <div className="col-span-4 text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground self-center">
                    {k}
                  </div>
                  <div className="col-span-8 text-sm text-foreground" style={TAB}>
                    {v}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[10px] text-muted-foreground leading-relaxed">
              ¹ Profit-participation figures are illustrative; see Section VI — Key Assumptions and Section VIII — Risk Factors.
            </p>
          </section>

          {/* II. Thesis */}
          <section className="px-12 py-10">
            <SectionLabel num="II." left="Thesis" right="Why this, why now" />
            <div className="grid grid-cols-12 gap-8">
              <p className="col-span-12 md:col-span-6 text-base text-foreground/90 leading-relaxed">
                The most resilient wealth is built on assets that never go out of style:{" "}
                <strong className="text-foreground">land, fuel, and long-term cash flows.</strong> America runs on cars, trucks, and travel—and the fuel retailers who serve them will always need prime sites to grow.
              </p>
              <p className="col-span-12 md:col-span-6 text-base text-foreground/90 leading-relaxed">
                North and South Carolina are two of the fastest-growing markets in the U.S. This structure offers exclusive access to a credit instrument with both current yield and perpetual equity-like participation in the lease cash flows of a 30+ site portfolio.
              </p>
            </div>
          </section>

          {/* III. Structure */}
          <section className="px-12 py-10">
            <SectionLabel num="III." left="Structure" right="The Instrument" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-7">
              {[
                ["Instrument", "Senior secured loan"],
                ["Security", "Hard real estate + site improvements"],
                ["Coupon", "15% fixed, paid annually in cash"],
                ["Term", "1–3 years; exit option at Yr 1 / Yr 2"],
                ["Upside", "25% of free cash flows, perpetual"],
                ["Geography", "North & South Carolina"],
                ["Allocation", "$10M total · friends & family"],
                ["Eligibility", "Accredited investors only (Reg D)"],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
                    {k}
                  </div>
                  <div className="text-lg font-light text-foreground mt-1" style={NUM}>
                    {v}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* IV. Lifecycle */}
          <section className="px-12 py-10">
            <SectionLabel num="IV." left="Investment Lifecycle" right="From Acquisition to Annuity" />
            <div className="grid grid-cols-5 gap-6 relative">
              <div className="absolute top-[3px] left-2 right-2 h-px bg-primary/25" />
              {lifecycle.map((s) => (
                <div key={s.step} className="relative">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary mb-4" />
                  <div className="text-[10px] font-mono text-muted-foreground tabular-nums">{s.step}</div>
                  <div className="text-xl font-light italic text-foreground mt-1" style={SERIF}>
                    {s.title}
                  </div>
                  <div className="text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground mt-1">
                    {s.window}
                  </div>
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{s.body}</p>
                  {s.callout && (
                    <p className="text-xs font-semibold text-primary mt-3 leading-relaxed">{s.callout}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* V. Cash flows */}
          <section className="px-12 py-10">
            <SectionLabel num="V." left="Illustrative Cash Flows" right="10-Year · Per $10M Invested" />
            <div className="bg-card border border-primary/15 p-6">
              <div className="flex items-center gap-6 text-[11px] text-muted-foreground mb-6">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 bg-primary" />
                  15% Interest Payment
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 bg-primary/35" />
                  25% FCF Share (perpetual)
                </div>
              </div>
              <div className="relative">
                {/* gridlines */}
                <div className="absolute inset-0 grid grid-rows-3">
                  <div className="border-t border-primary/10" />
                  <div className="border-t border-primary/10" />
                  <div className="border-t border-primary/10" />
                </div>
                <div className="relative grid grid-cols-10 gap-2 items-end h-56">
                  {cashflows.map((c) => (
                    <div key={c.y} className="flex flex-col justify-end items-center h-full gap-1">
                      <div className="w-full flex flex-col justify-end items-stretch h-full">
                        {c.interest > 0 && (
                          <div
                            className="bg-primary"
                            style={{ height: `${(c.interest / maxBar) * 100}%` }}
                            title={`Interest: $${c.interest}M`}
                          />
                        )}
                        {c.fcf > 0 && (
                          <div
                            className="bg-primary/35 mt-px"
                            style={{ height: `${(c.fcf / maxBar) * 100}%` }}
                            title={`FCF: $${c.fcf}M`}
                          />
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-muted-foreground mt-1 tabular-nums">{c.y}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-6 border-t border-primary/10 pt-4 text-xs text-muted-foreground">
                Year 3: <strong className="text-foreground">$10M principal repaid.</strong> FCF share continues in perpetuity as additional tranches come online.
              </div>
            </div>
            <p className="mt-4 text-[10px] text-muted-foreground leading-relaxed">
              Source: XBR Ventures management projections. Figures are illustrative and not guaranteed; see Section VI — Key Assumptions and Section VIII — Risk Factors.
            </p>

            <div className="grid grid-cols-3 gap-8 mt-8 divide-x divide-primary/15">
              {[
                { v: "$1.5M", l: "annual cash interest", b: "Per $10M invested, paid in cash at year-end. Not compounded." },
                { v: "$4.5M", l: "total interest · 3-yr term", b: "A 45% fixed return over the full term before any portfolio upside." },
                { v: "$500K+", l: "projected annuity¹", b: "Lifetime free-cash-flow share once leases stabilize, per $10M invested." },
              ].map((s, i) => (
                <div key={s.l} className={i === 0 ? "" : "pl-8"}>
                  <div className="text-3xl font-light tracking-tight text-foreground" style={NUM}>
                    {s.v}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1 italic" style={SERIF}>
                    {s.l}
                  </div>
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{s.b}</p>
                </div>
              ))}
            </div>
          </section>

          {/* VI. Key Assumptions */}
          <section className="px-12 py-10">
            <SectionLabel num="VI." left="Key Assumptions" right="How the Numbers Were Built" />
            <div className="grid grid-cols-12 gap-8">
              {[
                ["Interest rate", "Fixed 15% annual coupon on the secured loan, paid in cash at year-end. Not compounded."],
                ["Loan term", "1–3 years. Investor may exit with full principal after Year 1 or Year 2; otherwise principal is returned at the end of Year 3."],
                ["Tranche timing", "Capital deployed across three tranches as sites are sourced. FCF share for each tranche begins ~12–24 months after acquisition (T1: Y2, T2: Y3, T3: Y4)."],
                ["Perpetual 25% annuity", "25% of free cash flows from underlying triple-net leases. Modeled on lease revenue scaling toward ~$10M annually across 50 sites; 25% × FCF ≈ $500K+ per $10M invested, paid for the life of the leases."],
                ["Capital preservation", "Loan is senior and secured by hard real estate plus site improvements; tenant credit anchored by investment-grade and Fortune 500 retailers."],
              ].map(([k, v]) => (
                <div key={k} className="col-span-12 md:col-span-6">
                  <div className="text-lg font-light italic text-foreground" style={SERIF}>{k}</div>
                  <p className="text-xs text-foreground/85 mt-2 leading-relaxed">{v}</p>
                </div>
              ))}
            </div>
          </section>

          {/* VII. Tenants */}
          <section className="px-12 py-10">
            <SectionLabel num="VII." left="Retail Partners & Market" right="Triple-Net Tenants" />
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-12 md:col-span-9 grid grid-cols-2 gap-x-10 gap-y-6">
                {tenants.map((t) => (
                  <div key={t.name}>
                    <div className="flex items-center gap-3">
                      <div className="text-xl font-light text-foreground" style={SERIF}>
                        {t.name}
                      </div>
                      {t.tag && (
                        <span className="text-[9px] font-semibold tracking-[0.18em] uppercase border border-primary/30 text-primary px-2 py-0.5">
                          {t.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-foreground/85 mt-2 leading-relaxed">{t.detail}</p>
                  </div>
                ))}
              </div>
              <aside className="col-span-12 md:col-span-3 bg-primary text-primary-foreground p-5">
                <div className="text-[10px] font-semibold tracking-[0.22em] uppercase text-primary-foreground/70">
                  Focus Market
                </div>
                <div className="mt-4 text-3xl font-light leading-tight" style={NUM}>
                  North &amp; South Carolina
                </div>
                <p className="text-xs text-primary-foreground/85 mt-4 leading-relaxed">
                  Two of the fastest-growing U.S. markets. Access to a 100+ site pipeline over three years.
                </p>
              </aside>
            </div>
          </section>

          {/* VIII. Risk Factors */}
          <section className="px-12 py-10">
            <SectionLabel num="VIII." left="Risk Factors" right="Material Considerations" />
            <div className="border-t border-b border-primary/20 divide-y divide-primary/10">
              {riskFactors.map(([k, v]) => (
                <div key={k} className="grid grid-cols-12 gap-6 py-4">
                  <div className="col-span-4 text-sm font-light italic text-foreground self-start" style={SERIF}>
                    {k}
                  </div>
                  <p className="col-span-8 text-xs text-foreground/85 leading-relaxed">{v}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[10px] text-muted-foreground leading-relaxed">
              The foregoing is not an exhaustive list of risks. Investors should review the definitive Offering Materials in their entirety.
            </p>
          </section>

          {/* IX. Leadership */}
          <section className="px-12 py-10">
            <SectionLabel num="IX." left="Leadership" right="XBR Ventures" />
            <div className="grid grid-cols-3 gap-8">
              {leadership.map((p) => (
                <div key={p.name}>
                  <div className="text-sm italic text-muted-foreground" style={SERIF}>
                    {p.role}
                  </div>
                  <div className="text-2xl font-light text-foreground mt-1" style={SERIF}>
                    {p.name}
                  </div>
                  <p className="text-xs text-foreground/85 mt-3 leading-relaxed">{p.bio}</p>
                  {p.exits.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.exits.map((e) => (
                        <span
                          key={e}
                          className="text-[9px] font-semibold tracking-[0.14em] uppercase border border-primary/20 px-2 py-0.5 text-foreground/80"
                        >
                          {e}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* X. Summary */}
          <section className="px-12 py-10">
            <SectionLabel num="X." left="Summary" right="Preservation & Growth" />
            <p className="text-2xl font-light text-foreground leading-snug max-w-3xl" style={SERIF}>
              A rare blend of capital preservation and growth—current yield paired with perpetual participation in lease earnings.
            </p>
            <p className="mt-5 text-sm text-muted-foreground leading-relaxed max-w-2xl">
              Offered exclusively to our investor community. To request the full Offering Materials, contact your Capital Circle representative.
            </p>
          </section>

          {/* XI. Appendix */}
          <section className="px-12 py-10 border-t-2 border-gold">
            <SectionLabel num="XI." left="Appendix" right="Legal & Disclosure Notes" />

            <div className="border-t border-b border-primary/20 divide-y divide-primary/10">
              {[
                ["A. Sources & Methodology", "Quantitative figures are derived from XBR Ventures management projections as of October 2025, including site-level pro formas, tenant lease term sheets, and Capital Circle Ventures underwriting analysis. Retailer expansion figures (store counts, planned openings) are sourced from publicly available company disclosures. Illustrative cash flows in Section V assume staggered tranche deployment across the 30+ site Carolinas pipeline; see Section VI — Key Assumptions."],
                ["B. Confidentiality", "This document, including all data, projections, and analysis contained herein, is strictly private and confidential. It is delivered solely to the named recipient for the purpose of evaluating a potential investment in XBR Ventures and may not be reproduced, distributed, forwarded, or disclosed, in whole or in part, to any other person without the prior written consent of Capital Circle Ventures, LLC."],
                ["C. No Offer of Securities", "This communication does not constitute an offer to sell, or a solicitation of an offer to buy, any security. Any offer or sale of securities will be made only pursuant to definitive Offering Materials prepared by XBR Ventures and in accordance with applicable U.S. federal and state securities laws. In the event of any conflict between this document and the Offering Materials, the Offering Materials shall govern."],
                ["D. Forward-Looking Statements", "Statements regarding projected returns, lease pace, tranche timing, perpetual annuity figures, and pipeline build-out are forward-looking and based on management assumptions believed to be reasonable as of the date hereof. Actual results may differ materially. Recipients should not place undue reliance on such statements, which speak only as of their date. Neither XBR nor Capital Circle undertakes any obligation to update forward-looking statements to reflect subsequent events."],
                ["E. Eligibility & Transfer Restrictions", "The securities described herein will be offered only to \"accredited investors\" as defined in Rule 501(a) of Regulation D under the U.S. Securities Act of 1933 (the \"Securities Act\"). The securities have not been and will not be registered under the Securities Act or any state securities laws, are subject to substantial transfer restrictions, and may not be resold absent registration or an available exemption. There is no public market for the securities and none is expected to develop."],
                ["F. Conflicts of Interest", "Capital Circle Ventures, LLC has been engaged by XBR Ventures to provide consulting and marketing services in connection with this offering and may receive compensation in cash, equity, or both. Capital Circle and/or its principals may hold or acquire equity interests in XBR Ventures. Recipients should consider these relationships as material conflicts of interest when evaluating any information contained herein."],
                ["G. Tax & Legal Considerations", "Nothing in this document constitutes tax, legal, accounting, or investment advice. The tax, legal, and regulatory consequences of an investment in XBR will vary based on the investor's individual circumstances. Each prospective investor should consult its own independent legal, tax, and financial advisors before making any investment decision."],
                ["H. Risk of Loss", "An investment in XBR Ventures is speculative and involves a high degree of risk, including the possible loss of the entire investment. See Section VIII — Risk Factors for material considerations including construction and entitlement delays, tenant credit, refinancing risk, interest-rate and macroeconomic conditions, geographic and sector concentration, illiquidity, key-person dependence, and conflicts of interest. Past performance is not indicative of future results."],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-12 gap-6 py-4">
                  <div className="col-span-4 text-sm font-light italic text-foreground self-start" style={SERIF}>
                    {k}
                  </div>
                  <p className="col-span-8 text-xs text-foreground/85 leading-relaxed">{v}</p>
                </div>
              ))}
            </div>

            <p className="mt-6 text-[10px] text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Exhibit source.</strong> All exhibits (Sections I–IX): XBR Ventures management projections, October 2025; Capital Circle Ventures underwriting analysis; public company disclosures (Cenex/CHS Inc., Sheetz, Wawa, Dash In, Royal Farms). Figures are illustrative and not guaranteed.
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

export default XBRReport;

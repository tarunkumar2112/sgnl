import merge1 from "@/assets/clear-sgnl-merge-1.png";
import merge2 from "@/assets/clear-sgnl-merge-2.png";
import merge3 from "@/assets/clear-sgnl-merge-3.png";

const options = [
  {
    id: "01",
    name: "ClearSignal.",
    tagline: "The full word. The full story.",
    img: merge1,
    bg: "bg-[#FAFAF7]",
    description:
      "SGNL's vowels restored. 'Clear' set in an ultra-thin display weight, 'Signal' in medium — kerned as one continuous word with a refined hairline period. A precise outlined hexagon monogram anchors the left. No gradients, no glow — restraint as confidence.",
    rationale:
      "Best when the merged brand needs to stand on its own with new audiences (LPs, regulators, press) who don't already know SGNL.",
    palette: ["#FAFAF7", "#0B1F3A", "#1A1A1A", "#6B7280"],
    type: "SF Pro Display Ultralight + Medium · Tracked caps tagline",
  },
  {
    id: "02",
    name: "ClearSGNL.",
    tagline: "Two equities, one ticker.",
    img: merge2,
    bg: "bg-white",
    description:
      "Keeps SGNL's consonant-only wordmark intact and pairs it with an ultra-thin 'Clear' in midnight navy. The hex monogram on the left carries a small gold waveform — two brands collapsed into one quiet symbol. Reads as a serious institution, not a product.",
    rationale:
      "Best when SGNL has equity worth preserving — existing customers, press, recognition. Both brand voices stay visible.",
    palette: ["#FFFFFF", "#0B1F3A", "#B08D3F", "#6B7280"],
    type: "SF Pro Display Ultralight + Semibold · Tracked caps tagline",
  },
  {
    id: "03",
    name: "Clear | Signal",
    tagline: "Master brand. Annual report energy.",
    img: merge3,
    bg: "bg-[#0B1F3A]",
    description:
      "The most editorial of the three. Two words separated by a hairline gold rule — the same column divider you'd find in a Goldman Sachs prospectus. A hairline hex monogram sits above. No period. Reads like a proper company name, not a product brand.",
    rationale:
      "Best when positioning this as a joint venture or new entity, not an integration. The most premium institutional feel.",
    palette: ["#0B1F3A", "#FFFFFF", "#B08D3F", "#1A1A1A"],
    type: "SF Pro Display Thin · Hairline gold rule · Tracked caps tagline",
  },
];

export default function ClearSgnlBrandkit() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <header className="border-b border-border bg-[#0A0A2E] text-white">
        <div className="mx-auto max-w-6xl px-8 py-16">
          <p className="text-xs uppercase tracking-[0.3em] text-[#C9A84C] mb-4">
            Merged Brand Concept · Internal Demo
          </p>
          <h1 className="text-5xl md:text-6xl font-light tracking-tight">
            Clear Street <span className="font-bold text-[#C9A84C]">+</span>{" "}
            SGNL.
          </h1>
          <p className="mt-4 text-lg text-white/70 max-w-2xl">
            Three fused identities — one mark, one wordmark, one brand. Pick
            the one that matches how you want to position the integrated
            product.
          </p>
        </div>
      </header>

      {/* Naming note */}
      <section className="mx-auto max-w-6xl px-8 pt-12">
        <div className="rounded-lg border border-border bg-muted/30 p-6 text-sm">
          <div className="font-semibold mb-2 text-base">
            A note on the name
          </div>
          <p className="text-muted-foreground leading-relaxed">
            <strong>SGNL</strong> is "Signal" with the vowels stripped out —
            the same naming convention as GRPHL, MNTN, or LYFT. "GNL" on its
            own doesn't mean anything (which is why{" "}
            <em>Clear GNL</em> felt off). The three options below either{" "}
            <strong>restore the vowels</strong> (ClearSignal, Clear Signal) or{" "}
            <strong>keep SGNL's consonant-only wordmark</strong> intact
            (ClearSGNL). Pick the lane.
          </p>
        </div>
      </section>

      {/* Options */}
      <main className="mx-auto max-w-6xl px-8 py-12 space-y-20">
        {options.map((o) => (
          <section key={o.id} className="grid md:grid-cols-5 gap-8 items-start">
            <div className="md:col-span-2 space-y-3">
              <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Option {o.id}
              </div>
              <h2 className="text-3xl font-bold tracking-tight">{o.name}</h2>
              <p className="text-lg italic text-[#2A2AE0]">{o.tagline}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {o.description}
              </p>
              <p className="text-sm leading-relaxed pt-2 border-t border-border">
                <span className="font-semibold">When to use: </span>
                <span className="text-muted-foreground">{o.rationale}</span>
              </p>

              <div className="pt-4 space-y-3 text-sm">
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                    Palette
                  </div>
                  <div className="flex gap-2">
                    {o.palette.map((c) => (
                      <div key={c} className="flex flex-col items-start">
                        <div
                          className="h-10 w-10 rounded border border-border"
                          style={{ background: c }}
                        />
                        <div className="text-[10px] font-mono mt-1 text-muted-foreground">
                          {c}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                    Typography
                  </div>
                  <div>{o.type}</div>
                </div>
              </div>
            </div>

            <div
              className={`md:col-span-3 ${o.bg} border border-border rounded-lg p-10 flex items-center justify-center min-h-[320px]`}
            >
              <img
                src={o.img}
                alt={`${o.name} merged brand mark`}
                className="max-w-full h-auto"
                loading="lazy"
              />
            </div>
          </section>
        ))}

        {/* Naming alt suggestions */}
        <section className="border-t border-border pt-12">
          <h3 className="text-2xl font-bold tracking-tight mb-6">
            Other names to consider
          </h3>
          <div className="grid md:grid-cols-3 gap-6 text-sm">
            {[
              {
                n: "ClearSignal",
                d: "Most readable. Honors both brands. The natural winner.",
              },
              {
                n: "Signal by Clear Street",
                d: "Product-of relationship. Lower brand risk for Clear Street.",
              },
              {
                n: "Clear Intelligence",
                d: "Drops SGNL entirely. Reframes as a Clear Street product line.",
              },
            ].map((x) => (
              <div key={x.n} className="p-5 border border-border rounded-lg">
                <div className="font-semibold mb-1">{x.n}</div>
                <p className="text-muted-foreground">{x.d}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        Internal concept · not affiliated with Clear Street Holdings LLC.
      </footer>
    </div>
  );
}

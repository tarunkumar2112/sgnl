export function CompetitiveQuadrant() {
  return (
    <div className="my-6">
      <div className="relative w-full max-w-lg mx-auto aspect-square border border-slate-300 rounded-lg overflow-hidden">
        {/* Quadrant backgrounds */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
          <div className="bg-slate-50 border-r border-b border-slate-200" />
          <div className="bg-blue-50 border-b border-slate-200" />
          <div className="bg-red-50/40 border-r border-slate-200" />
          <div className="bg-slate-50" />
        </div>

        {/* Axis lines */}
        <div className="absolute inset-0">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-300" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-300" />
        </div>

        {/* Quadrant labels */}
        <span className="absolute top-3 left-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider leading-tight">
          Low Customization /<br />High Touch
        </span>
        <span className="absolute top-3 right-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider leading-tight text-right">
          High Customization /<br />High Touch
        </span>
        <span className="absolute bottom-3 left-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider leading-tight">
          Low Customization /<br />Low Touch
        </span>
        <span className="absolute bottom-3 right-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider leading-tight text-right">
          High Customization /<br />Low Touch
        </span>

        {/* Axis labels */}
        <span className="absolute -left-0.5 top-1/2 -translate-y-1/2 -rotate-90 text-[11px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap origin-center">
          ← Touch Level →
        </span>
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-5 text-[11px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">
          ← Customization →
        </span>

        {/* KPC — top-right quadrant (High Touch / High Customization) */}
        <div className="absolute" style={{ top: "18%", right: "18%" }}>
          <div className="flex items-center gap-2">
            <span className="relative flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3378BD] opacity-30" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-[#3378BD] border-2 border-white shadow-md" />
            </span>
            <span className="text-sm font-bold text-[#1B2C50]">Signl</span>
          </div>
        </div>

        {/* RIA Networks — top-right, offset from KPC */}
        <div className="absolute" style={{ top: "35%", right: "28%" }}>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-white shadow" />
            <span className="text-xs font-medium text-slate-500">RIA Networks</span>
          </div>
        </div>

        {/* Wirehouses — top-left (High Touch / Low Customization) */}
        <div className="absolute" style={{ top: "32%", left: "18%" }}>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex rounded-full h-3 w-3 bg-slate-400 border-2 border-white shadow" />
            <span className="text-xs font-medium text-slate-500">Wirehouses</span>
          </div>
        </div>

        {/* iCapital — bottom-right (Low Touch / High Customization) */}
        <div className="absolute" style={{ top: "72%", right: "18%" }}>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex rounded-full h-3 w-3 bg-orange-400 border-2 border-white shadow" />
            <span className="text-xs font-medium text-slate-500">iCapital</span>
          </div>
        </div>

        {/* CAIS — bottom-left area (Low Touch / Low Customization) */}
        <div className="absolute" style={{ top: "65%", left: "28%" }}>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex rounded-full h-3 w-3 bg-orange-400 border-2 border-white shadow" />
            <span className="text-xs font-medium text-slate-500">CAIS</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-5 mt-4 text-xs text-slate-500 flex-wrap">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3378BD]" /> Signl IR
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> RIA Networks
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-400" /> Incumbents
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Traditional
        </span>
      </div>
    </div>
  );
}

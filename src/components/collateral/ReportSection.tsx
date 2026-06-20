import { ReactNode } from "react";

/* ── Section wrapper ── */
export function ReportSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-900 border-l-[3px] border-[#1B2C50] pl-3 mb-4 uppercase tracking-wide text-[15px]">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

/* ── Bullet list ── */
export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 pl-1">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm">
          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#3378BD] shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/* ── Numbered steps ── */
export function NumberedSteps({ steps }: { steps: { title: string; description: string }[] }) {
  return (
    <ol className="space-y-4">
      {steps.map((step, i) => (
        <li key={i} className="flex items-start gap-4">
          <span
            className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
            style={{ background: "linear-gradient(135deg, #1B2C50, #3378BD)" }}
          >
            {i + 1}
          </span>
          <div>
            <p className="font-semibold text-slate-900 text-sm">{step.title}</p>
            <p className="text-sm text-slate-600 mt-0.5">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ── Callout box ── */
export function CalloutBox({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="border-l-4 border-[#3378BD] bg-blue-50/50 rounded-r-lg px-5 py-4">
      {title && <p className="font-semibold text-slate-900 text-sm mb-1">{title}</p>}
      <div className="text-sm text-slate-700">{children}</div>
    </div>
  );
}

/* ── Report table ── */
export function ReportTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-100">
            {headers.map((h, i) => (
              <th key={i} className="px-4 py-2.5 text-left font-semibold text-slate-700 text-xs uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className="border-t border-slate-100 even:bg-slate-50/50">
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-2.5 text-slate-700">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

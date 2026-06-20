import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  CheckCircle2,
  Send,
  Leaf,
  RotateCcw,
  Archive,
  ArrowRight,
  Clock,
  Filter,
  Layers,
} from "lucide-react";

const states = [
  {
    key: "pulsating",
    label: "Pulsating",
    icon: Activity,
    color: "text-amber-500",
    bg: "bg-amber-500/10 border-amber-500/30",
    desc: "Fresh signal in Daily Signals queue. Waiting for review.",
  },
  {
    key: "approved",
    label: "Approved",
    icon: CheckCircle2,
    color: "text-blue-500",
    bg: "bg-blue-500/10 border-blue-500/30",
    desc: "Reviewer accepted the draft. Transient — auto-advances to In-Sequence.",
  },
  {
    key: "in_sequence",
    label: "In-Sequence",
    icon: Send,
    color: "text-primary",
    bg: "bg-primary/10 border-primary/30",
    desc: "Enrolled in active outreach. Visible on /sequences → In-Sequence Leads.",
  },
  {
    key: "nurtured",
    label: "Nurtured",
    icon: Leaf,
    color: "text-success",
    bg: "bg-success/10 border-success/30",
    desc: "Sequence finished, no reply. Parked in /sequences → Nurtured tab.",
  },
  {
    key: "archived",
    label: "Archived",
    icon: Archive,
    color: "text-muted-foreground",
    bg: "bg-muted/40 border-border",
    desc: "Manually retired. Hidden from active views, retained in category folder.",
  },
];

const transitions = [
  { from: "Pulsating", to: "In-Sequence", trigger: "Reviewer clicks 'Approve & Start Sequence' on Daily Signals" },
  { from: "In-Sequence", to: "Nurtured", trigger: "Nightly cron: all steps sent + zero reply events" },
  { from: "In-Sequence", to: "Pulsating", trigger: "Manual 'Return to Intel' on In-Sequence row" },
  { from: "Nurtured", to: "Pulsating", trigger: "Manual 'Reactivate' on Nurtured row" },
  { from: "Any", to: "Archived", trigger: "Manual archive (retains category for filtering)" },
];

export default function LeadLifecycle() {
  return (
    <div className="container mx-auto px-6 py-8 max-w-5xl space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Layers className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-semibold">Lead Lifecycle</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          The state machine that moves a signal from raw intel through outreach to a permanent
          archive — without a lead ever appearing in two queues at once.
        </p>
      </div>

      {/* Summary card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Summary</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            Every lead carries two persistent fields: <code className="text-foreground">category</code>{" "}
            (HNW · Family Office · Advisor · Firm) and <code className="text-foreground">signal_status</code>{" "}
            (Pulsating · In-Sequence · Nurtured · Archived). Category is the permanent folder; status
            controls which workspace the lead surfaces in.
          </p>
          <p>
            Daily Signals shows only <Badge variant="outline" className="text-[10px] mx-1">pulsating</Badge>
            leads (5 most recent by default). Sequences shows{" "}
            <Badge variant="outline" className="text-[10px] mx-1">in_sequence</Badge> and{" "}
            <Badge variant="outline" className="text-[10px] mx-1">nurtured</Badge> in separate tabs.
            Firms / Family Offices / Advisors always show all leads regardless of status.
          </p>
        </CardContent>
      </Card>

      {/* State map */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Filter className="h-4 w-4" /> States
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {states.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.key} className={`rounded-lg border p-3 ${s.bg}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className={`h-4 w-4 ${s.color}`} />
                    <span className="text-xs font-semibold">{s.label}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-snug">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Workflow transitions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <ArrowRight className="h-4 w-4" /> Workflow
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b bg-secondary/30">
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">From</th>
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">To</th>
                <th className="text-left py-2 px-4 font-medium text-muted-foreground uppercase tracking-wider">Trigger</th>
              </tr>
            </thead>
            <tbody>
              {transitions.map((t, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-2.5 px-4">
                    <Badge variant="outline" className="text-[10px]">{t.from}</Badge>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      <Badge variant="outline" className="text-[10px]">{t.to}</Badge>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-muted-foreground">{t.trigger}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Automation */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4" /> Automation
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-3">
          <div>
            <p className="font-medium text-foreground text-xs uppercase tracking-wider mb-1">Nightly nurture sweep</p>
            <p>
              <code className="text-foreground">pg_cron</code> calls the{" "}
              <code className="text-foreground">nurture-completed-leads</code> edge function every night at{" "}
              <span className="text-foreground font-medium">2:00 AM UTC</span>. The function flips any{" "}
              <Badge variant="outline" className="text-[10px] mx-1">in_sequence</Badge> lead whose
              enrollment has all steps sent and no reply event over to{" "}
              <Badge variant="outline" className="text-[10px] mx-1">nurtured</Badge> and stamps{" "}
              <code className="text-foreground">app_settings.nurture_last_swept_at</code>.
            </p>
          </div>
          <div>
            <p className="font-medium text-foreground text-xs uppercase tracking-wider mb-1">Manual sweep</p>
            <p>
              The "Run sweep" button on the Nurtured tab invokes the same function on demand and
              refreshes the "Last swept" timestamp.
            </p>
          </div>
          <div>
            <p className="font-medium text-foreground text-xs uppercase tracking-wider mb-1">
              <RotateCcw className="h-3 w-3 inline mr-1" /> Reversibility
            </p>
            <p>
              "Return to Intel" and "Reactivate" both flip a lead back to{" "}
              <Badge variant="outline" className="text-[10px] mx-1">pulsating</Badge>, clearing the
              sequence and nurture timestamps so it re-enters Daily Signals cleanly.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Where to find */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Where to find leads</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <ul className="space-y-1.5">
            <li>• <span className="text-foreground font-medium">/daily-signals</span> — pulsating signals only (5 most recent)</li>
            <li>• <span className="text-foreground font-medium">/sequences → In-Sequence Leads</span> — active outreach (filterable by category)</li>
            <li>• <span className="text-foreground font-medium">/sequences → Nurtured</span> — completed without reply (filterable by category)</li>
            <li>• <span className="text-foreground font-medium">/firms · /family-offices · /advisors</span> — permanent archive by category, all statuses</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

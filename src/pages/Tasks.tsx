import { CRMLayout } from "@/components/CRMLayout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Plus, Sparkles, MessageSquare, Wrench, Clock, ChevronRight, Mail, MousePointer, Eye, Check, X } from "lucide-react";
import { useActivity } from "@/contexts/ActivityContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { PipelineEmailDialog, PipelineEmailContext } from "@/components/PipelineEmailDialog";
import { useToast } from "@/hooks/use-toast";

/* ── Pending approvals (high-signal) ── */
function usePendingApprovals() {
  return useQuery({
    queryKey: ["pending-approvals-count"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("id, full_name, company, signal_reason, email, created_at")
        .eq("signal_status", "pulsating")
        .is("approved_at", null)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data ?? [];
    },
  });
}

/* ── Follow-ups ── */
function useFollowUpTasks() {
  const queryClient = useQueryClient();
  const { data: followUps = [] } = useQuery({
    queryKey: ["follow-up-tasks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("follow_up_tasks")
        .select("*")
        .order("due_date", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const toggleFollowUp = async (id: string, done: boolean) => {
    await supabase
      .from("follow_up_tasks")
      .update({ done: !done, completed_at: !done ? new Date().toISOString() : null })
      .eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["follow-up-tasks"] });
  };

  return { followUps, toggleFollowUp };
}

/* ── Time estimate logic ── */
const estimateTime = (kind: "approval" | "response" | "maintenance", trigger?: string): string => {
  if (kind === "approval") return "2m";
  if (kind === "response") return trigger === "click" ? "5m" : "3m";
  return "1m";
};

/* ── Section colors ── */
const SECTIONS = {
  approvals: {
    label: "High-Signal Approvals",
    icon: Sparkles,
    accent: "text-[hsl(43,74%,49%)]",
    border: "border-[hsl(43,74%,49%)]/30",
    bg: "bg-[hsl(43,74%,49%)]/5",
    badge: "bg-[hsl(43,74%,49%)]/10 text-[hsl(43,74%,49%)] border-[hsl(43,74%,49%)]/30",
  },
  responses: {
    label: "Client Responses",
    icon: MessageSquare,
    accent: "text-[hsl(217,91%,60%)]",
    border: "border-[hsl(217,91%,60%)]/30",
    bg: "bg-[hsl(217,91%,60%)]/5",
    badge: "bg-[hsl(217,91%,60%)]/10 text-[hsl(217,91%,60%)] border-[hsl(217,91%,60%)]/30",
  },
  maintenance: {
    label: "Maintenance",
    icon: Wrench,
    accent: "text-muted-foreground",
    border: "border-border",
    bg: "bg-secondary/30",
    badge: "bg-secondary text-muted-foreground border-border",
  },
} as const;

const Tasks = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { tasks, toggleTask, setQuickLogOpen } = useActivity();
  const { followUps, toggleFollowUp } = useFollowUpTasks();
  const { data: approvals = [] } = usePendingApprovals();
  const [emailCtx, setEmailCtx] = useState<PipelineEmailContext | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [busyLead, setBusyLead] = useState<string | null>(null);

  const dismissApproval = async (leadId: string) => {
    setBusyLead(leadId);
    const { error } = await supabase
      .from("leads")
      .update({ signal_status: "nurtured" })
      .eq("id", leadId);
    setBusyLead(null);
    if (error) {
      toast({ title: "Couldn't dismiss", description: error.message, variant: "destructive" });
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["pending-approvals-count"] });
    toast({ title: "Dismissed", description: "Lead moved to nurtured." });
  };

  const openNudge = (task: any) => {
    setEmailCtx({
      advisorName: task.recipient_name ?? undefined,
      advisorEmail: task.recipient_email ?? undefined,
      firmName: task.firm_name ?? undefined,
      fund: task.fund ?? undefined,
      stage: task.stage ?? "Engaged",
    });
    setEmailOpen(true);
  };

  // Categorize follow-ups: clicks/opens = client responses; sgnl_followup = maintenance
  const responseFollowUps = followUps.filter((t: any) => !t.done && (t.trigger_type === "click" || t.trigger_type === "open"));
  const maintenanceFollowUps = followUps.filter((t: any) => !t.done && t.trigger_type !== "click" && t.trigger_type !== "open");
  const manualOpen = tasks.filter(t => !t.done);

  const TimeBadge = ({ minutes }: { minutes: string }) => (
    <Badge variant="outline" className="h-4 px-1.5 gap-1 text-[10px] font-mono font-medium border-border/60">
      <Clock className="h-2.5 w-2.5" />
      {minutes}
    </Badge>
  );

  const SectionHeader = ({ kind, count }: { kind: keyof typeof SECTIONS; count: number }) => {
    const cfg = SECTIONS[kind];
    const Icon = cfg.icon;
    return (
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`h-3.5 w-3.5 ${cfg.accent}`} />
        <h2 className={`text-[12px] font-semibold uppercase tracking-wider ${cfg.accent}`}>
          {cfg.label}
        </h2>
        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono border ${cfg.badge}`}>
          {count}
        </span>
      </div>
    );
  };

  return (
    <CRMLayout>
      <div className="max-w-7xl space-y-6 text-[12px]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">My Tasks</h1>
            <p className="text-muted-foreground text-[11px] mt-0.5">
              {approvals.length} approvals · {responseFollowUps.length} responses · {maintenanceFollowUps.length + manualOpen.length} maintenance
            </p>
          </div>
          <Button size="sm" className="h-8 text-[11px]" onClick={() => setQuickLogOpen(true)}>
            <Plus className="h-3 w-3 mr-1" /> Quick Log
          </Button>
        </div>

        {/* HIGH-SIGNAL APPROVALS */}
        <section>
          <SectionHeader kind="approvals" count={approvals.length} />
          {approvals.length === 0 ? (
            <p className="text-[11px] text-muted-foreground py-2">No pending approvals.</p>
          ) : (
            <div className="space-y-1.5">
              {approvals.map((lead: any) => (
                <div
                  key={lead.id}
                  className={`group flex items-center gap-2 px-3 py-2 rounded border ${SECTIONS.approvals.border} ${SECTIONS.approvals.bg} hover:bg-[hsl(43,74%,49%)]/10 transition-colors`}
                >
                  <Sparkles className={`h-3 w-3 flex-shrink-0 ${SECTIONS.approvals.accent}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12px] font-medium text-foreground truncate">{lead.full_name}</span>
                      {lead.company && (
                        <span className="text-[11px] text-muted-foreground truncate">· {lead.company}</span>
                      )}
                    </div>
                    {lead.signal_reason && (
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">{lead.signal_reason}</p>
                    )}
                  </div>
                  <TimeBadge minutes={estimateTime("approval")} />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                    disabled={busyLead === lead.id}
                    onClick={() => dismissApproval(lead.id)}
                  >
                    <X className="h-3 w-3 mr-0.5" /> Dismiss
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-[11px] font-medium text-[hsl(43,74%,49%)] hover:text-[hsl(43,74%,49%)]"
                    onClick={() => navigate(`/communication-approvals?leadId=${lead.id}`)}
                  >
                    <Check className="h-3 w-3 mr-0.5" /> Approve <ChevronRight className="h-3 w-3 ml-0.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* CLIENT RESPONSES */}
        <section>
          <SectionHeader kind="responses" count={responseFollowUps.length} />
          {responseFollowUps.length === 0 ? (
            <p className="text-[11px] text-muted-foreground py-2">No new client responses.</p>
          ) : (
            <div className="space-y-1.5">
              {responseFollowUps.map((task: any) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded border ${SECTIONS.responses.border} ${SECTIONS.responses.bg}`}
                >
                  <Checkbox
                    checked={task.done}
                    onCheckedChange={() => toggleFollowUp(task.id, task.done)}
                    className="h-3.5 w-3.5"
                  />
                  {task.trigger_type === "click" ? (
                    <MousePointer className={`h-3 w-3 flex-shrink-0 ${SECTIONS.responses.accent}`} />
                  ) : (
                    <Eye className={`h-3 w-3 flex-shrink-0 ${SECTIONS.responses.accent}`} />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12px] font-medium text-foreground truncate">{task.recipient_name}</span>
                      <span className="text-[11px] text-muted-foreground truncate">· {task.recipient_email}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">{task.note}</p>
                  </div>
                  <TimeBadge minutes={estimateTime("response", task.trigger_type)} />
                  {task.recipient_email && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-[11px] font-medium"
                      onClick={() => openNudge(task)}
                    >
                      <Mail className="h-3 w-3 mr-1" /> Nudge
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* MAINTENANCE */}
        <section>
          <SectionHeader kind="maintenance" count={maintenanceFollowUps.length + manualOpen.length} />
          {maintenanceFollowUps.length + manualOpen.length === 0 ? (
            <p className="text-[11px] text-muted-foreground py-2">All clear.</p>
          ) : (
            <div className="space-y-1.5">
              {manualOpen.map(task => (
                <div
                  key={task.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded border ${SECTIONS.maintenance.border} ${SECTIONS.maintenance.bg}`}
                >
                  <Checkbox
                    checked={task.done}
                    onCheckedChange={() => toggleTask(task.id)}
                    className="h-3.5 w-3.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-[12px] text-foreground truncate">{task.note}</p>
                      {task.stage && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded border bg-primary/10 text-primary border-primary/30 font-medium">
                          {task.stage}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                      {task.advisorName} · {task.firmName} · due {task.dueDate}
                    </p>
                  </div>
                  {task.dealId && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-[10px]"
                      onClick={() => navigate("/pipeline")}
                    >
                      View deal <ChevronRight className="h-3 w-3 ml-0.5" />
                    </Button>
                  )}
                  <TimeBadge minutes={estimateTime("maintenance")} />
                </div>
              ))}
              {maintenanceFollowUps.map((task: any) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded border ${SECTIONS.maintenance.border} ${SECTIONS.maintenance.bg}`}
                >
                  <Checkbox
                    checked={task.done}
                    onCheckedChange={() => toggleFollowUp(task.id, task.done)}
                    className="h-3.5 w-3.5"
                  />
                  <Mail className={`h-3 w-3 flex-shrink-0 ${SECTIONS.maintenance.accent}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12px] font-medium text-foreground truncate">{task.recipient_name}</span>
                      <span className="text-[11px] text-muted-foreground truncate">· {task.due_date}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">{task.note}</p>
                  </div>
                  <TimeBadge minutes={estimateTime("maintenance")} />
                  {task.recipient_email && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-[11px] font-medium"
                      onClick={() => openNudge(task)}
                    >
                      <Mail className="h-3 w-3 mr-1" /> Nudge
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <PipelineEmailDialog open={emailOpen} onOpenChange={setEmailOpen} context={emailCtx} />
    </CRMLayout>
  );
};

export default Tasks;

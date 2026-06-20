import { useState, useRef, useEffect, useMemo } from "react";
import { z } from "zod";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";
import { kanbanStages, kanbanDeals, advisors, firms, ACTIVE_PIPELINE_STAGES, type KanbanDeal } from "@/data/mockData";
import { GripVertical, LayoutGrid, Table as TableIcon, ListPlus, Mail, Phone, Copy, ExternalLink, FileText, MailOpen, MousePointerClick, MailX, Building2, User as UserIcon, Clock } from "lucide-react";
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from "@/components/ui/table";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card";
import { useTeam } from "@/contexts/TeamContext";
import { useActivity } from "@/contexts/ActivityContext";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { PipelineEmailDialog, type PipelineEmailContext } from "@/components/PipelineEmailDialog";
import { supabase } from "@/integrations/supabase/client";

type OutreachInfo = {
  status: string | null;
  openCount: number;
  clickCount: number;
  openedAt: string | null;
  clickedAt: string | null;
  recipientEmail: string | null;
  sentAt: string | null;
};


const daysSince = (iso: string): number => {
  const d = new Date(iso).getTime();
  if (isNaN(d)) return 0;
  return Math.floor((Date.now() - d) / 86400000);
};
const staleChip = (days: number) =>
  days > 60 ? "bg-destructive/15 text-destructive border-destructive/30"
  : days > 30 ? "bg-warning/15 text-warning border-warning/30"
  : "bg-secondary text-muted-foreground border-border";

const findAdvisorForDeal = (deal: KanbanDeal) =>
  advisors.find(a => a.name === deal.advisorName)
  ?? advisors.find(a => a.firmName === deal.firmName);
const findFirmForDeal = (deal: KanbanDeal) =>
  firms.find(f => f.name === deal.firmName);

const stageStyle = (stage: string) => {
  switch (stage) {
    case "Prospecting": return "bg-muted-foreground";
    case "Engaged": return "bg-primary";
    case "Reviewing": return "bg-warning";
    case "Committed": return "bg-success";
    case "Closed/Funded": return "bg-funded";
    default: return "bg-muted-foreground";
  }
};

const stageBadge = (stage: string) => {
  switch (stage) {
    case "Closed/Funded": return "bg-funded/15 text-funded border-funded/30";
    case "Committed": return "bg-success/15 text-success border-success/30";
    case "Reviewing": return "bg-warning/15 text-warning border-warning/30";
    case "Engaged": return "bg-primary/15 text-primary border-primary/30";
    default: return "bg-secondary text-muted-foreground border-border";
  }
};

// Inline editable cell
function EditableCell({ value, onSave, className = "", validate }: { value: string; onSave: (v: string) => void; className?: string; validate?: (v: string) => string | null }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const commit = () => {
    if (validate) {
      const err = validate(draft);
      if (err) { setError(err); return; }
    }
    setEditing(false);
    setError(null);
    if (draft !== value) onSave(draft);
  };

  if (!editing) {
    return (
      <span
        className={`cursor-pointer hover:bg-accent/30 px-1.5 py-0.5 rounded transition-colors ${className}`}
        onDoubleClick={() => { setDraft(value); setError(null); setEditing(true); }}
        title="Double-click to edit"
      >
        {value}
      </span>
    );
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        className={`bg-background border rounded px-1.5 py-0.5 text-xs w-full outline-none focus:ring-1 ${error ? "border-destructive focus:ring-destructive" : "border-ring focus:ring-ring"}`}
        value={draft}
        onChange={e => { setDraft(e.target.value); setError(null); }}
        onBlur={commit}
        onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setDraft(value); setError(null); setEditing(false); } }}
      />
      {error && <p className="absolute text-[9px] text-destructive mt-0.5 whitespace-nowrap">{error}</p>}
    </div>
  );
}

const validateCurrency = (v: string): string | null => {
  if (!/^\$[\d,]+(\.\d{1,2})?(K|M|B)?$/i.test(v.trim())) return "Must be currency (e.g. $5M)";
  return null;
};

const Pipeline = () => {
  const { getVisibleDealIds } = useTeam();
  const { addTask, setQuickLogOpen } = useActivity();
  const navigate = useNavigate();
  const visibleIds = getVisibleDealIds();
  const [deals, setDeals] = useState<KanbanDeal[]>([]);
  const [view, setView] = useState<"kanban" | "table">("kanban");
  
  const [emailCtx, setEmailCtx] = useState<PipelineEmailContext | null>(null);
  const [outreachByKey, setOutreachByKey] = useState<Record<string, OutreachInfo>>({});

  // Pull real deals from DB + most recent outreach delivery per advisor
  useEffect(() => {
    (async () => {
      const { data: dbDeals } = await supabase
        .from("deals")
        .select("id, advisor_name, firm_name, fund, amount, stage, probability, last_activity")
        .is("archived_at", null);
      if (dbDeals?.length) {
        const mapped: KanbanDeal[] = dbDeals.map((d: any) => ({
          id: d.id,
          advisorName: d.advisor_name,
          firmName: d.firm_name,
          fund: d.fund ?? "TBD",
          amount: d.amount ?? "$0",
          stage: d.stage ?? "Prospecting",
          probability: d.probability ?? 10,
          lastActivity: d.last_activity ?? "",
        }));
        setDeals(prev => {
          const ids = new Set(prev.map(p => p.id));
          return [...prev, ...mapped.filter(m => !ids.has(m.id))];
        });
      }

      const { data: deliveries } = await supabase
        .from("fund_update_deliveries")
        .select("recipient_name, recipient_email, email_status, open_count, click_count, opened_at, clicked_at, created_at")
        .order("created_at", { ascending: false });
      if (deliveries?.length) {
        const map: Record<string, OutreachInfo> = {};
        for (const d of deliveries as any[]) {
          const key = (d.recipient_name || "").toLowerCase().trim();
          if (!key || map[key]) continue; // first = most recent
          map[key] = {
            status: d.email_status,
            openCount: d.open_count ?? 0,
            clickCount: d.click_count ?? 0,
            openedAt: d.opened_at,
            clickedAt: d.clicked_at,
            recipientEmail: d.recipient_email,
            sentAt: d.created_at,
          };
        }
        setOutreachByKey(map);
      }
    })();
  }, []);

  const outreachFor = (deal: KanbanDeal): OutreachInfo | undefined =>
    outreachByKey[deal.advisorName.toLowerCase().trim()];

  const openEmail = (deal: KanbanDeal, advisor: ReturnType<typeof findAdvisorForDeal>) => {
    const o = outreachFor(deal);
    setEmailCtx({
      advisorName: deal.advisorName,
      advisorEmail: advisor?.email ?? o?.recipientEmail ?? undefined,
      firmName: deal.firmName,
      fund: deal.fund,
      stage: deal.stage,
      amount: deal.amount,
    });
  };


  const copyEmail = (email: string) => {
    navigator.clipboard.writeText(email).then(() => {
      toast({ title: "Email copied", description: email });
    });
  };

  const createTaskFromDeal = (deal: KanbanDeal) => {
    const due = new Date();
    due.setDate(due.getDate() + 3);
    addTask({
      id: `t-${Date.now()}`,
      advisorId: deal.id,
      advisorName: deal.advisorName,
      firmName: deal.firmName,
      note: `Follow up on ${deal.fund} (${deal.amount}) — ${deal.stage}`,
      dueDate: due.toISOString().slice(0, 10),
      done: false,
      createdAt: new Date().toISOString().slice(0, 10),
      dealId: deal.id,
      stage: deal.stage,
      fund: deal.fund,
    });
    toast({
      title: "Task created",
      description: `Added to My Tasks → Maintenance for ${deal.advisorName}`,
      action: (
        <Button size="sm" variant="outline" onClick={() => navigate("/tasks")}>
          View
        </Button>
      ) as any,
    });
  };

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, destination } = result;
    setDeals(prev =>
      prev.map(d => d.id === draggableId ? { ...d, stage: destination.droppableId } : d)
    );
  };

  const updateDeal = (id: string, field: keyof KanbanDeal, value: string) => {
    setDeals(prev => prev.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const columns = ACTIVE_PIPELINE_STAGES.map(stage => ({
    stage,
    deals: deals.filter(d => d.stage === stage),
    total: deals.filter(d => d.stage === stage).reduce((sum, d) => sum + parseFloat(d.amount.replace(/[$M,]/g, '')), 0),
  }));

  return (
    <CRMLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Pipeline</h1>
            <p className="text-muted-foreground text-xs mt-0.5">
              {view === "kanban" ? "Drag deals across stages" : "Double-click amounts or dates to edit inline"}
            </p>
          </div>
          <div className="flex items-center gap-1 bg-secondary rounded-md p-0.5">
            <Button
              variant={view === "kanban" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs gap-1.5"
              onClick={() => setView("kanban")}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </Button>
            <Button
              variant={view === "table" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs gap-1.5"
              onClick={() => setView("table")}
            >
              <TableIcon className="h-3.5 w-3.5" /> Table
            </Button>
          </div>
        </div>

        {view === "kanban" ? (
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 min-h-[50vh] md:min-h-[70vh]">
              {columns.map((col) => (
                <div key={col.stage} className="flex flex-col">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full ${stageStyle(col.stage)}`} />
                      <h3 className="text-xs font-semibold">{col.stage}</h3>
                      <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded-full">{col.deals.length}</span>
                    </div>
                    <span className="text-[10px] font-display font-medium text-muted-foreground">${col.total.toFixed(0)}M</span>
                  </div>

                  <Droppable droppableId={col.stage}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 space-y-2 p-1.5 rounded-lg transition-colors min-h-[200px] ${
                          snapshot.isDraggingOver ? "bg-primary/5 border border-dashed border-primary/30" : "bg-secondary/20 border border-transparent"
                        }`}
                      >
                        {col.deals.map((deal, index) => {
                          const advisor = findAdvisorForDeal(deal);
                          const firm = findFirmForDeal(deal);
                          const lastNote = advisor?.timeline?.[0];
                          const outreach = outreachFor(deal);
                          const outreachDays = outreach?.clickedAt
                            ? daysSince(outreach.clickedAt)
                            : outreach?.openedAt
                            ? daysSince(outreach.openedAt)
                            : outreach?.sentAt
                            ? daysSince(outreach.sentAt)
                            : null;
                          const staleDays = outreachDays ?? (advisor ? daysSince(advisor.lastContacted) : null);
                          const outreachLabel = outreach?.clickedAt
                            ? `Clicked ${daysSince(outreach.clickedAt)}d ago`
                            : outreach?.openedAt
                            ? `Opened ${daysSince(outreach.openedAt)}d ago`
                            : outreach?.sentAt
                            ? `Sent ${daysSince(outreach.sentAt)}d ago`
                            : null;

                          return (
                          <Draggable key={deal.id} draggableId={deal.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                style={{ ...provided.draggableProps.style }}
                              >
                                <Card
                                  className={`shadow-none border transition-shadow ${
                                    snapshot.isDragging ? "shadow-lg ring-1 ring-primary/30" : "hover:shadow-sm"
                                  } ${deal.stage === "Closed/Funded" ? "border-funded/30" : ""}`}
                                >
                                  <CardContent className="p-3">
                                    <div className="flex items-start justify-between mb-1.5">
                                      <HoverCard openDelay={150} closeDelay={80}>
                                        <HoverCardTrigger asChild>
                                          <button
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onMouseDown={(e) => e.stopPropagation()}
                                            onClick={(e) => { e.stopPropagation(); navigate(`/firms?firm=${encodeURIComponent(deal.firmName)}`); }}
                                            className="font-medium text-xs leading-tight pr-2 text-left hover:text-primary hover:underline underline-offset-2 truncate"
                                            title="View firm"
                                          >
                                            {deal.firmName}
                                          </button>

                                        </HoverCardTrigger>
                                        <HoverCardContent
                                          align="start"
                                          side="top"
                                          className="w-72 p-3"
                                          onPointerDown={(e) => e.stopPropagation()}
                                          onMouseDown={(e) => e.stopPropagation()}
                                        >
                                          <div className="flex items-start gap-2 mb-2">
                                            <div className="h-8 w-8 rounded bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                              <Building2 className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                              <p className="text-sm font-semibold leading-tight truncate">{deal.firmName}</p>
                                              {firm && (
                                                <p className="text-[10px] text-muted-foreground mt-0.5">
                                                  Tier {firm.tier} · {firm.city}, {firm.state}
                                                </p>
                                              )}
                                            </div>
                                          </div>
                                          {firm ? (
                                            <div className="grid grid-cols-3 gap-2 text-[10px] mb-2">
                                              <div className="bg-secondary/50 rounded p-1.5">
                                                <div className="text-muted-foreground uppercase tracking-wider text-[9px]">AUM</div>
                                                <div className="font-semibold">{firm.aumDisplay}</div>
                                              </div>
                                              <div className="bg-secondary/50 rounded p-1.5">
                                                <div className="text-muted-foreground uppercase tracking-wider text-[9px]">Advisors</div>
                                                <div className="font-semibold">{firm.advisorCount}</div>
                                              </div>
                                              <div className="bg-secondary/50 rounded p-1.5">
                                                <div className="text-muted-foreground uppercase tracking-wider text-[9px]">Custodian</div>
                                                <div className="font-semibold truncate">{firm.custodian}</div>
                                              </div>
                                            </div>
                                          ) : (
                                            <p className="text-[10px] text-muted-foreground italic mb-2">No firm record found.</p>
                                          )}
                                          {outreachLabel && (
                                            <div className="text-[10px] text-muted-foreground mb-2">
                                              Last outreach: <span className="text-foreground">{outreachLabel}</span>
                                            </div>
                                          )}
                                          <button
                                            onClick={(e) => { e.stopPropagation(); navigate(`/firms?firm=${encodeURIComponent(deal.firmName)}`); }}
                                            className="w-full text-[11px] inline-flex items-center justify-center gap-1 border border-border rounded py-1.5 hover:bg-accent transition-colors"
                                          >
                                            Open firm profile <ExternalLink className="h-3 w-3" />
                                          </button>

                                        </HoverCardContent>
                                      </HoverCard>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          onPointerDown={(e) => e.stopPropagation()}
                                          onMouseDown={(e) => e.stopPropagation()}
                                          onClick={(e) => { e.stopPropagation(); openEmail(deal, advisor); }}
                                          className="text-muted-foreground hover:text-primary"
                                          title={advisor?.email ? `AI compose email to ${advisor.email}` : "AI compose email"}
                                        >
                                          <Mail className="h-3 w-3" />
                                        </button>
                                        <span
                                          {...provided.dragHandleProps}
                                          className="cursor-grab active:cursor-grabbing select-none p-1 -m-1 rounded hover:bg-accent/60 transition-colors"
                                          title="Drag card"
                                        >
                                          <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
                                        </span>
                                      </div>
                                    </div>

                                    <HoverCard openDelay={150} closeDelay={80}>
                                      <HoverCardTrigger asChild>
                                        <button
                                          onPointerDown={(e) => e.stopPropagation()}
                                          onMouseDown={(e) => e.stopPropagation()}
                                          onClick={(e) => { e.stopPropagation(); navigate("/advisors"); }}
                                          className="text-[10px] text-muted-foreground hover:text-primary hover:underline underline-offset-2 mb-2 block text-left"
                                          title="View advisor"
                                        >
                                          {deal.advisorName}
                                        </button>
                                      </HoverCardTrigger>
                                      <HoverCardContent
                                        align="start"
                                        side="top"
                                        className="w-72 p-3"
                                        onPointerDown={(e) => e.stopPropagation()}
                                        onMouseDown={(e) => e.stopPropagation()}
                                      >
                                        <div className="flex items-start gap-2 mb-2">
                                          <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                            <UserIcon className="h-4 w-4" />
                                          </div>
                                          <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold leading-tight truncate">{deal.advisorName}</p>
                                            <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                                              {advisor?.title ?? "Advisor"} · {deal.firmName}
                                            </p>
                                          </div>
                                        </div>
                                        {advisor ? (
                                          <>
                                            <div className="space-y-1 text-[11px] mb-2">
                                              {advisor.email && (
                                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                                  <Mail className="h-3 w-3 shrink-0" />
                                                  <span className="truncate">{advisor.email}</span>
                                                  <button
                                                    onClick={(e) => { e.stopPropagation(); copyEmail(advisor.email); }}
                                                    className="ml-auto hover:text-foreground"
                                                    title="Copy email"
                                                  >
                                                    <Copy className="h-2.5 w-2.5" />
                                                  </button>
                                                </div>
                                              )}
                                              {advisor.phone && (
                                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                                  <Phone className="h-3 w-3 shrink-0" />
                                                  <span>{advisor.phone}</span>
                                                </div>
                                              )}
                                              <div className="text-muted-foreground">
                                                AUM {advisor.aum} · Tier {advisor.tier} · {advisor.allocations.length} alloc
                                              </div>
                                            </div>
                                            {outreach ? (
                                              <div className="text-[10px] bg-secondary/40 rounded p-1.5 mb-2 space-y-0.5">
                                                <div className="uppercase tracking-wider font-medium text-[9px] text-muted-foreground">Last Outreach</div>
                                                {outreach.clickedAt ? (
                                                  <div className="inline-flex items-center gap-1 text-success">
                                                    <MousePointerClick className="h-2.5 w-2.5" /> Clicked {daysSince(outreach.clickedAt)}d ago
                                                  </div>
                                                ) : outreach.openedAt ? (
                                                  <div className="inline-flex items-center gap-1 text-primary">
                                                    <MailOpen className="h-2.5 w-2.5" /> Opened {daysSince(outreach.openedAt)}d ago
                                                  </div>
                                                ) : (
                                                  <div className="inline-flex items-center gap-1 text-muted-foreground">
                                                    <Mail className="h-2.5 w-2.5" /> Sent — no opens yet
                                                  </div>
                                                )}
                                                <div className="text-[9px] text-muted-foreground">
                                                  {outreach.openCount} open{outreach.openCount === 1 ? "" : "s"} · {outreach.clickCount} click{outreach.clickCount === 1 ? "" : "s"}
                                                </div>
                                              </div>
                                            ) : lastNote ? (
                                              <div className="text-[10px] text-muted-foreground bg-secondary/40 rounded p-1.5 mb-2">
                                                <div className="flex items-center justify-between mb-0.5">
                                                  <span className="uppercase tracking-wider font-medium text-[9px]">{lastNote.type}</span>
                                                  <span className="text-[9px]">{lastNote.date}</span>
                                                </div>
                                                <p className="line-clamp-2 leading-snug">{lastNote.content}</p>
                                              </div>
                                            ) : (
                                              <div className="text-[10px] text-muted-foreground italic inline-flex items-center gap-1 mb-2">
                                                <MailX className="h-3 w-3" /> No outreach sent yet
                                              </div>
                                            )}
                                          </>
                                        ) : (
                                          <p className="text-[10px] text-muted-foreground italic mb-2">No advisor record found.</p>
                                        )}
                                        <div className="grid grid-cols-3 gap-1">
                                          <button
                                            onClick={(e) => { e.stopPropagation(); openEmail(deal, advisor); }}
                                            className="h-7 rounded border border-border hover:bg-accent text-muted-foreground hover:text-foreground flex items-center justify-center"
                                            title="AI compose email"
                                          >
                                            <Mail className="h-3 w-3" />
                                          </button>
                                          <button
                                            onClick={(e) => { e.stopPropagation(); createTaskFromDeal(deal); }}
                                            className="h-7 rounded border border-border hover:bg-accent text-muted-foreground hover:text-foreground flex items-center justify-center"
                                            title="Add task"
                                          >
                                            <ListPlus className="h-3 w-3" />
                                          </button>
                                          <button
                                            onClick={(e) => { e.stopPropagation(); navigate("/advisors"); }}
                                            className="h-7 rounded border border-border hover:bg-accent text-muted-foreground hover:text-foreground flex items-center justify-center"
                                            title="Open profile"
                                          >
                                            <ExternalLink className="h-3 w-3" />
                                          </button>
                                        </div>
                                      </HoverCardContent>
                                    </HoverCard>

                                    {advisor && (
                                      <p className="text-[10px] text-muted-foreground/80 mb-2 truncate">
                                        {advisor.aum} · Tier {advisor.tier} · {advisor.allocations.length} alloc
                                      </p>
                                    )}
                                    <div className="rounded-md bg-secondary/40 border border-border/50 px-2 py-1.5 mb-2">
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                          <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Fund</div>
                                          <div className="text-[11px] font-medium truncate">{deal.fund}</div>
                                        </div>
                                        <span className={`text-sm font-display font-semibold shrink-0 ${
                                          deal.stage === "Closed/Funded" ? "text-funded" :
                                          deal.stage === "Committed" ? "text-success" : ""
                                        }`}>{deal.amount}</span>
                                      </div>
                                    </div>
                                    <div className="mt-2">
                                      <div className="h-1 w-full rounded-full bg-secondary overflow-hidden">
                                        <div
                                          className={`h-full ${deal.stage === "Closed/Funded" ? "bg-funded" : "bg-primary"}`}
                                          style={{ width: `${deal.probability}%` }}
                                        />
                                      </div>
                                    </div>
                                    <div className="flex items-center justify-between mt-2 gap-2">
                                      <span className="text-[10px] text-muted-foreground inline-flex items-center gap-1 min-w-0 truncate">
                                        <Clock className="h-2.5 w-2.5 shrink-0" />
                                        <span className="truncate">
                                          Last contact: {staleDays !== null ? `${staleDays}d ago` : "—"}
                                        </span>
                                      </span>
                                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full border shrink-0 ${
                                        staleDays !== null ? staleChip(staleDays) : "bg-secondary text-muted-foreground border-border"
                                      }`}>
                                        {outreachLabel ?? deal.lastActivity}
                                      </span>
                                    </div>

                                  </CardContent>
                                </Card>
                              </div>
                            )}
                          </Draggable>
                          );
                        })}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              ))}
            </div>
          </DragDropContext>
        ) : (
          /* TABLE VIEW */
          <Card className="shadow-none border">
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/30">
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium w-[200px]">Firm</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium">Advisor</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium">Fund</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium">Stage</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium text-right">Amount</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium text-right">Last Activity</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium text-right">Prob.</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium text-right w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deals.map((deal) => (
                    <TableRow key={deal.id} className="group hover:bg-accent/10">
                      <TableCell className="py-2 text-xs font-medium">{deal.firmName}</TableCell>
                      <TableCell className="py-2 text-xs text-muted-foreground">{deal.advisorName}</TableCell>
                      <TableCell className="py-2 text-xs text-muted-foreground">{deal.fund}</TableCell>
                      <TableCell className="py-2">
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${stageBadge(deal.stage)}`}>
                          {deal.stage}
                        </span>
                      </TableCell>
                      <TableCell className="py-2 text-right">
                        <EditableCell
                          value={deal.amount}
                          onSave={(v) => updateDeal(deal.id, "amount", v)}
                          className="text-xs font-display font-semibold"
                          validate={validateCurrency}
                        />
                      </TableCell>
                      <TableCell className="py-2 text-right">
                        <EditableCell
                          value={deal.lastActivity}
                          onSave={(v) => updateDeal(deal.id, "lastActivity", v)}
                          className="text-xs text-muted-foreground"
                        />
                      </TableCell>
                      <TableCell className="py-2 text-right text-xs text-muted-foreground font-display">{deal.probability}%</TableCell>
                      <TableCell className="py-2 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 px-2 text-[10px] gap-1"
                            onClick={() => openEmail(deal, findAdvisorForDeal(deal))}
                            title="AI compose email"
                          >
                            <Mail className="h-3 w-3" /> Email
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 px-2 text-[10px] gap-1"
                            onClick={() => createTaskFromDeal(deal)}
                            title="Create follow-up task"
                          >
                            <ListPlus className="h-3 w-3" /> Task
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </div>
      <PipelineEmailDialog
        open={emailCtx !== null}
        onOpenChange={(o) => { if (!o) setEmailCtx(null); }}
        context={emailCtx}
      />
    </CRMLayout>
  );
};

export default Pipeline;

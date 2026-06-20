import { useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Plus, Zap, Play, Pause, Trash2, Mail, Clock, Users, ChevronRight,
  Loader2, GripVertical, X, Send, UserMinus, AlertCircle, Sparkles,
  ChevronDown, Eye, MousePointer,
} from "lucide-react";
import { AIDraftModal } from "@/components/AIDraftModal";
import { InSequenceLeads } from "@/components/InSequenceLeads";
import { NurturedLeads } from "@/components/NurturedLeads";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

// ── Types ──

type Sequence = {
  id: string;
  name: string;
  description: string;
  status: string;
  created_at: string;
  steps: Step[];
  enrollment_count: number;
  apollo_sequence_id?: string | null;
};

type Step = {
  id: string;
  step_order: number;
  subject: string;
  body_template: string;
  delay_days: number;
};

type Enrollment = {
  id: string;
  contact_id: string;
  status: string;
  current_step: number;
  enrolled_at: string;
  contact?: { full_name: string; email: string };
};

// ── Hooks ──

function useSequences() {
  return useQuery({
    queryKey: ["email-sequences"],
    queryFn: async () => {
      const { data: seqs, error } = await supabase
        .from("email_sequences")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      // Fetch steps and enrollment counts for each sequence
      const ids = (seqs || []).map((s: any) => s.id);
      const [stepsRes, enrollRes] = await Promise.all([
        supabase.from("email_sequence_steps").select("*").in("sequence_id", ids).order("step_order"),
        supabase.from("email_sequence_enrollments").select("sequence_id").in("sequence_id", ids),
      ]);

      const stepsMap: Record<string, Step[]> = {};
      for (const s of stepsRes.data || []) {
        if (!stepsMap[s.sequence_id]) stepsMap[s.sequence_id] = [];
        stepsMap[s.sequence_id].push(s as Step);
      }

      const countMap: Record<string, number> = {};
      for (const e of enrollRes.data || []) {
        countMap[e.sequence_id] = (countMap[e.sequence_id] || 0) + 1;
      }

      return (seqs || []).map((s: any) => ({
        ...s,
        steps: stepsMap[s.id] || [],
        enrollment_count: countMap[s.id] || 0,
      })) as Sequence[];
    },
  });
}

function useEnrollments(sequenceId: string | null) {
  return useQuery({
    queryKey: ["email-sequence-enrollments", sequenceId],
    enabled: !!sequenceId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_sequence_enrollments")
        .select("*, profiles:contact_id(full_name, email)")
        .eq("sequence_id", sequenceId!)
        .order("enrolled_at", { ascending: false });
      if (error) throw error;
      return (data || []).map((e: any) => ({
        ...e,
        contact: e.profiles || { full_name: "Unknown", email: "" },
      })) as Enrollment[];
    },
  });
}

function useContacts() {
  return useQuery({
    queryKey: ["contacts-for-enrollment"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, created_at")
        .neq("email", "")
        .order("created_at", { ascending: false })
        .range(0, 4999);
      if (error) throw error;
      return data || [];
    },
  });
}

// ── Page ──

const Sequences = () => {
  const { data: sequences = [], isLoading } = useSequences();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  const selected = sequences.find((s) => s.id === selectedId) || null;

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const { data, error } = await supabase
        .from("email_sequences")
        .insert({ name: newName.trim(), description: newDesc.trim() } as any)
        .select()
        .single();
      if (error) throw error;
      await queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
      setSelectedId(data.id);
      setCreateOpen(false);
      setNewName("");
      setNewDesc("");
      toast({ title: "Sequence created" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const [activating, setActivating] = useState(false);

  const handleToggleStatus = async (seq: Sequence) => {
    const newStatus = seq.status === "active" ? "paused" : "active";
    const isActivating = newStatus === "active";

    if (isActivating) {
      setActivating(true);
      try {
        if (seq.steps.length === 0) {
          toast({ title: "Add steps first", description: "Sequence needs at least one step before activating.", variant: "destructive" });
          return;
        }

        await supabase.from("email_sequences").update({ status: "active" } as any).eq("id", seq.id);
        queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
        toast({ title: "Sequence activated!", description: "Emails will be sent via SendGrid on schedule." });
      } catch (err: any) {
        toast({ title: "Activation failed", description: err.message, variant: "destructive" });
      } finally {
        setActivating(false);
      }
    } else {
      await supabase.from("email_sequences").update({ status: "paused" } as any).eq("id", seq.id);
      queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
      toast({ title: "Sequence paused" });
    }
  };

  const handleDelete = async (seq: Sequence) => {
    await supabase.from("email_sequences").delete().eq("id", seq.id);
    if (selectedId === seq.id) setSelectedId(null);
    queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
    toast({ title: "Sequence deleted" });
  };

  const handleRunNow = async () => {
    try {
      toast({ title: "Running sequence executor…" });
      const { data, error } = await supabase.functions.invoke("execute-sequence-steps");
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast({
        title: "Sequence executor complete",
        description: `Sent: ${data.sent || 0}, Skipped: ${data.skipped || 0}, Completed: ${data.completed || 0}`,
      });
      queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
      queryClient.invalidateQueries({ queryKey: ["email-sequence-enrollments"] });
    } catch (err: any) {
      toast({ title: "Executor failed", description: err.message, variant: "destructive" });
    }
  };

  return (
    <CRMLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-display font-bold">Sequences</h1>
            <p className="text-xs text-muted-foreground">Build and manage outreach sequences — sent natively via SendGrid</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={handleRunNow}>
              <Send className="h-3 w-3" /> Run Now
            </Button>
            <Button size="sm" className="h-8 text-xs gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3 w-3" /> New Sequence
            </Button>
          </div>
        </div>

        <Tabs defaultValue="builder" className="space-y-4">
          <TabsList className="h-8">
            <TabsTrigger value="builder" className="text-xs h-7">Sequence Builder</TabsTrigger>
            <TabsTrigger value="in-sequence" className="text-xs h-7">In-Sequence Leads</TabsTrigger>
            <TabsTrigger value="nurtured" className="text-xs h-7">Nurtured</TabsTrigger>
          </TabsList>

          <TabsContent value="in-sequence" className="mt-3">
            <InSequenceLeads />
          </TabsContent>

          <TabsContent value="nurtured" className="mt-3">
            <NurturedLeads />
          </TabsContent>

          <TabsContent value="builder" className="mt-3">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Sequence list */}
          <div className="space-y-2">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="shadow-none border animate-pulse">
                  <CardContent className="p-4 h-20" />
                </Card>
              ))
            ) : sequences.length === 0 ? (
              <Card className="shadow-none border">
                <CardContent className="p-8 text-center">
                  <Zap className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No sequences yet</p>
                  <Button variant="outline" size="sm" className="mt-3 text-xs" onClick={() => setCreateOpen(true)}>
                    Create your first sequence
                  </Button>
                </CardContent>
              </Card>
            ) : (
              sequences.map((seq) => (
                <Card
                  key={seq.id}
                  className={`shadow-none border cursor-pointer transition-colors hover:bg-secondary/30 ${
                    selectedId === seq.id ? "border-primary bg-primary/5" : ""
                  }`}
                  onClick={() => setSelectedId(seq.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">{seq.name}</p>
                          <Badge
                            variant="outline"
                            className={`text-[9px] shrink-0 ${
                              seq.status === "active"
                                ? "bg-success/10 text-success border-success/20"
                                : seq.status === "paused"
                                ? "bg-warning/10 text-warning border-warning/20"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {seq.status}
                          </Badge>
                        </div>
                        {seq.description && (
                          <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">{seq.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Mail className="h-3 w-3" /> {seq.steps.length} step{seq.steps.length !== 1 ? "s" : ""}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Users className="h-3 w-3" /> {seq.enrollment_count} enrolled
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Send className="h-3 w-3" /> SendGrid
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Detail panel */}
          <div className="lg:col-span-2">
            {selected ? (
              <SequenceDetail
                sequence={selected}
                onToggleStatus={() => handleToggleStatus(selected)}
                onDelete={() => handleDelete(selected)}
                activating={activating}
              />
            ) : (
              <Card className="shadow-none border">
                <CardContent className="p-12 text-center">
                  <Mail className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Select a sequence to edit</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
          </TabsContent>
        </Tabs>


        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base">New Sequence</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium">Name</label>
                <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Cold Outreach Q1" className="mt-1 h-8 text-xs" />
              </div>
              <div>
                <label className="text-xs font-medium">Description</label>
                <Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Brief description…" className="mt-1 text-xs min-h-[60px]" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button size="sm" disabled={!newName.trim() || creating} onClick={handleCreate}>
                {creating ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </CRMLayout>
  );
};

// ── Sequence Detail ──

function SequenceDetail({
  sequence,
  onToggleStatus,
  onDelete,
  activating = false,
}: {
  sequence: Sequence;
  onToggleStatus: () => void;
  onDelete: () => void;
  activating?: boolean;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return (
    <Card className="shadow-none border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-display">{sequence.name}</CardTitle>
            {sequence.description && <p className="text-[10px] text-muted-foreground mt-0.5">{sequence.description}</p>}
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-[10px] gap-1"
              onClick={onToggleStatus}
              disabled={activating}
            >
              {activating ? <Loader2 className="h-3 w-3 animate-spin" /> : sequence.status === "active" ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {activating ? "Activating…" : sequence.status === "active" ? "Pause" : "Activate"}
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-[10px] text-destructive gap-1" onClick={onDelete}>
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <Tabs defaultValue="steps">
          <TabsList className="h-8">
            <TabsTrigger value="steps" className="text-xs h-7">Steps</TabsTrigger>
            <TabsTrigger value="contacts" className="text-xs h-7">Contacts</TabsTrigger>
          </TabsList>

          <TabsContent value="steps" className="mt-3">
            <StepEditor sequenceId={sequence.id} steps={sequence.steps} />
          </TabsContent>

          <TabsContent value="contacts" className="mt-3">
            <EnrollmentManager sequenceId={sequence.id} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

// ── Step Editor ──

function StepEditor({ sequenceId, steps }: { sequenceId: string; steps: Step[] }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: "", body_template: "", delay_days: 0 });
  const [aiDraftOpen, setAiDraftOpen] = useState(false);
  const [aiDraftTarget, setAiDraftTarget] = useState<"new" | string>("new"); // "new" or step id

  const handleAdd = async () => {
    setAdding(true);
    try {
      const nextOrder = steps.length + 1;
      const { error } = await supabase.from("email_sequence_steps").insert({
        sequence_id: sequenceId,
        step_order: nextOrder,
        subject: form.subject,
        body_template: form.body_template,
        delay_days: form.delay_days,
      } as any);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
      setForm({ subject: "", body_template: "", delay_days: 0 });
      toast({ title: "Step added" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setAdding(false);
    }
  };

  const handleUpdate = async (stepId: string) => {
    try {
      const { error } = await supabase
        .from("email_sequence_steps")
        .update({ subject: form.subject, body_template: form.body_template, delay_days: form.delay_days } as any)
        .eq("id", stepId);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
      setEditingId(null);
      toast({ title: "Step updated" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (stepId: string) => {
    await supabase.from("email_sequence_steps").delete().eq("id", stepId);
    queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
    toast({ title: "Step removed" });
  };

  return (
    <div className="space-y-3">
      {steps.map((step, idx) => (
        <div key={step.id} className="border rounded p-3 space-y-2">
          {editingId === step.id ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium text-muted-foreground">Step {idx + 1}</span>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" className="h-6 text-[10px] gap-1" onClick={() => { setAiDraftTarget(step.id); setAiDraftOpen(true); }}>
                    <Sparkles className="h-2.5 w-2.5" /> AI Draft
                  </Button>
                  <Button variant="outline" size="sm" className="h-6 text-[10px]" onClick={() => handleUpdate(step.id)}>Save</Button>
                  <Button variant="ghost" size="sm" className="h-6 text-[10px]" onClick={() => setEditingId(null)}>Cancel</Button>
                </div>
              </div>
              <Input value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} placeholder="Subject line" className="h-7 text-xs" />
              <Textarea value={form.body_template} onChange={(e) => setForm((f) => ({ ...f, body_template: e.target.value }))} placeholder="Email body template…" className="text-xs min-h-[80px]" />
              <div className="flex items-center gap-2">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <Input
                  type="number"
                  min={0}
                  value={form.delay_days}
                  onChange={(e) => setForm((f) => ({ ...f, delay_days: parseInt(e.target.value) || 0 }))}
                  className="h-7 text-xs w-20"
                />
                <span className="text-[10px] text-muted-foreground">days after previous step</span>
              </div>
            </>
          ) : (
            <div
              className="flex items-start justify-between cursor-pointer"
              onClick={() => {
                setEditingId(step.id);
                setForm({ subject: step.subject, body_template: step.body_template, delay_days: step.delay_days });
              }}
            >
              <div className="flex items-start gap-2 min-w-0">
                <div className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{step.subject || <span className="text-muted-foreground italic">No subject</span>}</p>
                  <p className="text-[10px] text-muted-foreground line-clamp-1">{step.body_template || "No body"}</p>
                  {step.delay_days > 0 && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground mt-0.5">
                      <Clock className="h-2.5 w-2.5" /> {step.delay_days} day{step.delay_days !== 1 ? "s" : ""} delay
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-destructive shrink-0"
                onClick={(e) => { e.stopPropagation(); handleDelete(step.id); }}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      ))}

      {/* Add step form */}
      <div className="border border-dashed rounded p-3 space-y-2">
        <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Add Step {steps.length + 1}</p>
        <Input
          value={form.subject}
          onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
          placeholder="Subject line"
          className="h-7 text-xs"
          disabled={!!editingId}
        />
        <Textarea
          value={form.body_template}
          onChange={(e) => setForm((f) => ({ ...f, body_template: e.target.value }))}
          placeholder="Email body template… Use {{name}}, {{company}} for merge fields"
          className="text-xs min-h-[80px]"
          disabled={!!editingId}
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <Input
              type="number"
              min={0}
              value={form.delay_days}
              onChange={(e) => setForm((f) => ({ ...f, delay_days: parseInt(e.target.value) || 0 }))}
              className="h-7 text-xs w-20"
              disabled={!!editingId}
            />
            <span className="text-[10px] text-muted-foreground">days delay</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[10px] gap-1"
            disabled={!!editingId}
            onClick={() => { setAiDraftTarget("new"); setAiDraftOpen(true); }}
          >
            <Sparkles className="h-3 w-3" /> AI Draft
          </Button>
          <Button
            size="sm"
            className="h-7 text-[10px] gap-1"
            disabled={!form.subject.trim() || adding || !!editingId}
            onClick={handleAdd}
          >
            {adding ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
            Add Step
          </Button>
        </div>
      </div>

      <AIDraftModal
        open={aiDraftOpen}
        onOpenChange={setAiDraftOpen}
        stepNumber={aiDraftTarget === "new" ? steps.length + 1 : (steps.findIndex((s) => s.id === aiDraftTarget) + 1)}
        totalSteps={aiDraftTarget === "new" ? steps.length + 1 : steps.length}
        onApprove={(subject, body) => {
          setForm((f) => ({ ...f, subject, body_template: body }));
          if (aiDraftTarget !== "new") {
            setEditingId(aiDraftTarget);
          }
        }}
      />
    </div>
  );
}

// ── Enrollment Manager ──

function EnrollmentRow({ enrollment: e, onRemove }: { enrollment: Enrollment; onRemove: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);

  const { data: events = [], isLoading: loadingEvents } = useQuery({
    queryKey: ["sequence-events", e.id],
    enabled: expanded,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_sequence_events")
        .select("*, email_sequence_steps:step_id(step_order, subject)")
        .eq("enrollment_id", e.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });

  const eventIcon = (type: string) => {
    if (type === "opened") return <Eye className="h-3 w-3 text-primary" />;
    if (type === "clicked") return <MousePointer className="h-3 w-3 text-accent-foreground" />;
    return <Send className="h-3 w-3 text-muted-foreground" />;
  };

  const eventLabel = (type: string) => {
    if (type === "opened") return "Opened";
    if (type === "clicked") return "Clicked";
    return "Sent";
  };

  return (
    <div className="rounded border border-border">
      <div
        className="flex items-center justify-between p-2.5 cursor-pointer hover:bg-muted/30"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2 min-w-0">
          <ChevronDown className={`h-3 w-3 shrink-0 text-muted-foreground transition-transform ${expanded ? "" : "-rotate-90"}`} />
          <div className="min-w-0">
            <p className="text-xs font-medium truncate">{e.contact?.full_name}</p>
            <p className="text-[10px] text-muted-foreground truncate">{e.contact?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant={e.status === "completed" ? "default" : e.status === "active" ? "secondary" : "outline"} className="text-[9px]">
            Step {e.current_step} · {e.status}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-destructive"
            onClick={(ev) => { ev.stopPropagation(); onRemove(e.id); }}
          >
            <UserMinus className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border px-4 py-3">
          {loadingEvents ? (
            <div className="flex justify-center py-2"><Loader2 className="h-3 w-3 animate-spin text-muted-foreground" /></div>
          ) : events.length === 0 ? (
            <p className="text-[10px] text-muted-foreground text-center py-2">No steps executed yet — waiting for next cron run</p>
          ) : (
            <div className="relative pl-4 space-y-2">
              <div className="absolute left-[5px] top-1 bottom-1 w-px bg-border" />
              {events.map((ev: any) => (
                <div key={ev.id} className="flex items-start gap-2 relative">
                  <div className="absolute left-[-13px] top-0.5 h-3 w-3 rounded-full bg-background border border-border flex items-center justify-center">
                    {eventIcon(ev.event_type)}
                  </div>
                  <div className="ml-1">
                    <p className="text-[11px] font-medium text-foreground">
                      {eventLabel(ev.event_type)}
                      {ev.email_sequence_steps && (
                        <span className="text-muted-foreground font-normal ml-1">
                          — Step {ev.email_sequence_steps.step_order}: {ev.email_sequence_steps.subject || "Untitled"}
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {format(new Date(ev.created_at), "MMM d, yyyy h:mm a")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EnrollmentManager({ sequenceId }: { sequenceId: string }) {
  const { data: enrollments = [], isLoading } = useEnrollments(sequenceId);
  const { data: contacts = [] } = useContacts();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [contactSearch, setContactSearch] = useState("");
  const [enrolling, setEnrolling] = useState<string | null>(null);

  const enrolledIds = new Set(enrollments.map((e) => e.contact_id));
  const available = contacts.filter(
    (c) => !enrolledIds.has(c.id) && c.email && (
      c.full_name.toLowerCase().includes(contactSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(contactSearch.toLowerCase())
    )
  );

  const handleEnroll = async (contactId: string) => {
    setEnrolling(contactId);
    try {
      const contact = contacts.find((c) => c.id === contactId);
      if (!contact?.email) throw new Error("Contact has no email");

      const { error } = await supabase.from("email_sequence_enrollments").insert({
        sequence_id: sequenceId,
        contact_id: contactId,
      } as any);
      if (error) throw error;

      queryClient.invalidateQueries({ queryKey: ["email-sequence-enrollments", sequenceId] });
      queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
      setEnrollOpen(false);
      setContactSearch("");
      toast({ title: "Contact enrolled", description: `${contact.full_name} added to sequence — emails sent via SendGrid` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setEnrolling(null);
    }
  };

  const handleRemove = async (enrollmentId: string) => {
    await supabase.from("email_sequence_enrollments").delete().eq("id", enrollmentId);
    queryClient.invalidateQueries({ queryKey: ["email-sequence-enrollments", sequenceId] });
    queryClient.invalidateQueries({ queryKey: ["email-sequences"] });
    toast({ title: "Contact removed" });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{enrollments.length} enrolled</p>
        <Button variant="outline" size="sm" className="h-7 text-[10px] gap-1" onClick={() => setEnrollOpen(!enrollOpen)}>
          <Plus className="h-3 w-3" /> Enroll Contact
        </Button>
      </div>

      {enrollOpen && (
        <div className="border rounded p-3 space-y-2">
          <Input
            placeholder="Search contacts…"
            value={contactSearch}
            onChange={(e) => setContactSearch(e.target.value)}
            className="h-7 text-xs"
          />
          <div className="max-h-[200px] overflow-y-auto space-y-1">
            {available.slice(0, 20).map((c) => (
              <div key={c.id} className="flex items-center justify-between p-2 rounded hover:bg-secondary/30">
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{c.full_name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{c.email}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 text-[10px] shrink-0"
                  disabled={enrolling === c.id}
                  onClick={() => handleEnroll(c.id)}
                >
                  {enrolling === c.id ? <Loader2 className="h-3 w-3 animate-spin" /> : "Enroll"}
                </Button>
              </div>
            ))}
            {available.length === 0 && (
              <p className="text-[10px] text-muted-foreground text-center py-3">No matching contacts</p>
            )}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      ) : enrollments.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-6">No contacts enrolled yet</p>
      ) : (
        <div className="space-y-1">
          {enrollments.map((e) => (
            <EnrollmentRow key={e.id} enrollment={e} onRemove={handleRemove} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Sequences;

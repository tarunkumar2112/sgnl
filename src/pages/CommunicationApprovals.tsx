import { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sparkles, Edit3, Send, Check, X, Radio, Mail, Building2, User as UserIcon, Inbox, Wand2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ComplianceFooter } from "@/components/ComplianceFooter";

type DraftRow = {
  id: string;
  created_at: string;
  subject: string | null;
  body: string | null;
  recipient_name: string | null;
  recipient_email: string | null;
  profile_id: string | null;
  firm_id: string | null;
  source: string;
  metadata: any;
};

type LeadSignal = {
  id: string;
  full_name: string;
  company: string | null;
  email: string | null;
  signal_status: string;
  signal_reason: string | null;
  category: string;
  source_name: string | null;
};

function useApprovals() {
  return useQuery({
    queryKey: ["communication-approvals"],
    queryFn: async () => {
      const { data: drafts } = await supabase
        .from("historical_context")
        .select("id, created_at, subject, body, recipient_name, recipient_email, profile_id, firm_id, source, metadata")
        .eq("entry_type", "ai_draft")
        .order("created_at", { ascending: false })
        .limit(100);

      const list = (drafts || []) as DraftRow[];

      // Pull related leads by recipient email (best effort linkage to SGNL signals)
      const emails = Array.from(new Set(list.map((d) => d.recipient_email).filter(Boolean))) as string[];
      let leadsByEmail: Record<string, LeadSignal> = {};
      if (emails.length) {
        const { data: leads } = await supabase
          .from("leads")
          .select("id, full_name, company, email, signal_status, signal_reason, category, source_name")
          .in("email", emails);
        for (const l of (leads || []) as LeadSignal[]) {
          if (l.email) leadsByEmail[l.email.toLowerCase()] = l;
        }
      }

      return list.map((d) => ({
        draft: d,
        lead: d.recipient_email ? leadsByEmail[d.recipient_email.toLowerCase()] : undefined,
      }));
    },
  });
}

const categoryColor = (cat?: string) => {
  switch (cat) {
    case "hnw": return "bg-amber-500/10 text-amber-600 border-amber-500/20";
    case "family_office": return "bg-purple-500/10 text-purple-600 border-purple-500/20";
    case "advisor": return "bg-blue-500/10 text-blue-600 border-blue-500/20";
    case "firm": return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
    default: return "bg-muted text-muted-foreground border-border";
  }
};

export default function CommunicationApprovals() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [searchParams] = useSearchParams();
  const focusedLeadId = searchParams.get("leadId");
  const { data: rows = [], isLoading } = useApprovals();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { subject: string; body: string }>>({});
  const [sending, setSending] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState("");
  const [generating, setGenerating] = useState(false);
  const [enriching, setEnriching] = useState(false);

  const handleEnrichEmail = async () => {
    if (!focusedLead) return;
    setEnriching(true);
    try {
      const { data, error } = await supabase.functions.invoke("enrich-lead-email", {
        body: { leadId: focusedLead.id },
      });
      if (error) throw error;
      const found = (data as any)?.email;
      if (!found) throw new Error((data as any)?.error || "No email found");
      toast({ title: "Email found", description: found });
      qc.invalidateQueries({ queryKey: ["focused-lead", focusedLeadId] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Enrichment failed";
      toast({ title: "Could not find email", description: msg, variant: "destructive" });
    } finally {
      setEnriching(false);
    }
  };

  // Fetch the lead referenced via ?leadId= so users arriving from "Quick Review" see context
  const { data: focusedLead } = useQuery({
    queryKey: ["focused-lead", focusedLeadId],
    enabled: !!focusedLeadId,
    queryFn: async () => {
      const { data } = await supabase
        .from("leads")
        .select("id, full_name, company, email, signal_status, signal_reason, category, source_name, approved_at")
        .eq("id", focusedLeadId!)
        .maybeSingle();
      return data as (LeadSignal & { approved_at: string | null }) | null;
    },
  });

  // Has the focused lead already got a draft in the visible queue?
  const focusedHasDraft = useMemo(() => {
    if (!focusedLead?.email) return false;
    return rows.some((r) => r.draft.recipient_email?.toLowerCase() === focusedLead.email!.toLowerCase());
  }, [rows, focusedLead]);

  const handleGenerateDraft = async () => {
    if (!focusedLead) return;
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("draft-compose-email", {
        body: {
          prompt: `First-touch outreach to ${focusedLead.full_name}${focusedLead.company ? ` at ${focusedLead.company}` : ""}. Triggering signal: ${focusedLead.signal_reason || "high-signal lead"}. Keep it warm, brief, and suggest a quick intro call.`,
          recipientName: focusedLead.full_name,
          recipientEmail: focusedLead.email,
        },
      });
      if (error) throw error;
      const subject = (data as any)?.subject || "";
      const body = (data as any)?.body || "";
      const { error: insErr } = await supabase.from("historical_context").insert({
        entry_type: "ai_draft",
        source: "CommunicationApprovals.QuickReview",
        subject,
        body,
        recipient_name: focusedLead.full_name,
        recipient_email: focusedLead.email,
        metadata: { lead_id: focusedLead.id, signal_reason: focusedLead.signal_reason },
      } as any);
      if (insErr) throw insErr;
      toast({ title: "Draft created", description: "Review and approve below." });
      qc.invalidateQueries({ queryKey: ["communication-approvals"] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not generate draft";
      toast({ title: "Draft failed", description: msg, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const visible = useMemo(
    () => rows.filter((r) => {
      if (dismissed.has(r.draft.id)) return false;
      if (!filter.trim()) return true;
      const q = filter.toLowerCase();
      return (
        r.draft.subject?.toLowerCase().includes(q) ||
        r.draft.recipient_name?.toLowerCase().includes(q) ||
        r.draft.recipient_email?.toLowerCase().includes(q) ||
        r.lead?.signal_reason?.toLowerCase().includes(q)
      );
    }),
    [rows, dismissed, filter],
  );

  const getValue = (id: string, field: "subject" | "body", fallback: string) =>
    drafts[id]?.[field] ?? fallback;

  const setValue = (id: string, field: "subject" | "body", value: string) =>
    setDrafts((p) => ({ ...p, [id]: { subject: p[id]?.subject ?? "", body: p[id]?.body ?? "", [field]: value } }));

  const handleApproveSend = async (row: typeof rows[number]) => {
    const { draft, lead } = row;
    if (!draft.recipient_email) {
      toast({ title: "Missing recipient", description: "No email on this draft", variant: "destructive" });
      return;
    }
    setSending(draft.id);
    try {
      const subject = getValue(draft.id, "subject", draft.subject || "");
      const body = getValue(draft.id, "body", draft.body || "");

      const { error: sendErr } = await supabase.functions.invoke("send-email", {
        body: {
          to: draft.recipient_email,
          to_name: draft.recipient_name || draft.recipient_email,
          subject,
          html: body.replace(/\n/g, "<br/>"),
          text: body,
        },
      });
      if (sendErr) throw sendErr;

      // Move associated lead to in_sequence
      if (lead?.id) {
        await supabase
          .from("leads")
          .update({
            signal_status: "in_sequence",
            sequence_started_at: new Date().toISOString(),
            approved_at: new Date().toISOString(),
          })
          .eq("id", lead.id);
      }

      // Fire-and-forget: schedule a 48h follow-up calendar event in the background.
      // We intentionally do NOT await so the UI returns immediately on send success.
      supabase.functions
        .invoke("schedule-followup", {
          body: {
            lead_id: lead?.id ?? null,
            lead_name: draft.recipient_name || lead?.full_name || draft.recipient_email,
            recipient_email: draft.recipient_email,
            draft_id: draft.id,
            signal_reason: lead?.signal_reason ?? null,
          },
        })
        .catch((e) => console.warn("schedule-followup (non-blocking) failed:", e));

      // Log the approved send
      await supabase.from("historical_context").insert({
        entry_type: "manual_email",
        source: "CommunicationApprovals",
        subject,
        body,
        recipient_email: draft.recipient_email,
        recipient_name: draft.recipient_name,
        profile_id: draft.profile_id,
        firm_id: draft.firm_id,
        metadata: { approved_from_draft: draft.id, lead_id: lead?.id || null },
      } as any);

      setDismissed((s) => new Set(s).add(draft.id));
      setEditingId(null);
      toast({ title: "Sent", description: `Approved & sent to ${draft.recipient_name || draft.recipient_email}` });
      qc.invalidateQueries({ queryKey: ["communication-approvals"] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Send failed";
      toast({ title: "Failed to send", description: msg, variant: "destructive" });
    } finally {
      setSending(null);
    }
  };

  return (
    <CRMLayout>
      <div className="p-6 space-y-5 max-w-6xl mx-auto">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Communication Approvals
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Review AI-drafted emails triggered by SGNL Signals. Edit, then approve & send to move the lead into sequence.
            </p>
          </div>
          <Badge variant="outline" className="text-[10px] gap-1">
            <Inbox className="h-3 w-3" />
            {visible.length} pending
          </Badge>
        </header>

        <Input
          placeholder="Filter by recipient, subject, or signal…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-8 text-xs max-w-sm"
        />

        {/* Referenced lead context (from Quick Review on My Tasks) */}
        {focusedLead && !focusedHasDraft && (
          <Card className="border-primary/30 bg-primary/[0.03]">
            <CardContent className="py-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-[9px] gap-1 bg-primary/10 text-primary border-primary/30">
                      <Radio className="h-2.5 w-2.5 animate-pulse" /> Quick Review
                    </Badge>
                    <Badge variant="outline" className={`text-[9px] ${categoryColor(focusedLead.category)}`}>
                      {focusedLead.category.replace("_", " ")}
                    </Badge>
                  </div>
                  <div className="text-sm font-medium">{focusedLead.full_name}</div>
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground flex-wrap">
                    {focusedLead.company && (
                      <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{focusedLead.company}</span>
                    )}
                    {focusedLead.email && (
                      <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{focusedLead.email}</span>
                    )}
                  </div>
                  {focusedLead.signal_reason && (
                    <div className="rounded-md border border-primary/15 bg-background px-3 py-2 mt-2">
                      <div className="text-[9px] font-semibold uppercase tracking-wider text-primary mb-0.5">Triggering Signal</div>
                      <p className="text-[11px] leading-snug">{focusedLead.signal_reason}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                <p className="text-[11px] text-muted-foreground">
                  {focusedLead.email
                    ? "No AI draft has been generated for this lead yet."
                    : "No email on file. Enrich via Apollo to unlock outreach."}
                </p>
                <div className="flex gap-1.5">
                  {!focusedLead.email && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-[11px] gap-1"
                      onClick={handleEnrichEmail}
                      disabled={enriching}
                    >
                      <Sparkles className="h-3 w-3" />
                      {enriching ? "Searching Apollo…" : "Enrich email"}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    className="h-7 text-[11px] gap-1"
                    onClick={handleGenerateDraft}
                    disabled={generating || !focusedLead.email}
                  >
                    <Wand2 className="h-3 w-3" />
                    {generating ? "Drafting…" : "Draft email with AI"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-48 w-full" />)}
          </div>
        ) : visible.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-xs text-muted-foreground">
              <Inbox className="h-8 w-8 mx-auto mb-2 opacity-40" />
              No drafts pending approval. New AI-drafted emails will appear here.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {visible.map(({ draft, lead }) => {
              const isEditing = editingId === draft.id;
              const subject = getValue(draft.id, "subject", draft.subject || "");
              const body = getValue(draft.id, "body", draft.body || "");
              return (
                <Card key={draft.id} className="overflow-hidden">
                  <CardHeader className="pb-3 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="text-[9px] gap-1 bg-primary/5 text-primary border-primary/20">
                            <Sparkles className="h-2.5 w-2.5" /> AI Draft
                          </Badge>
                          {lead && (
                            <Badge variant="outline" className={`text-[9px] gap-1 ${categoryColor(lead.category)}`}>
                              <Radio className="h-2.5 w-2.5 animate-pulse" />
                              SGNL Signal · {lead.category.replace("_", " ")}
                            </Badge>
                          )}
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(draft.created_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center gap-3 text-xs">
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <UserIcon className="h-3 w-3" />
                            {draft.recipient_name || "—"}
                          </span>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            {draft.recipient_email || "—"}
                          </span>
                          {lead?.company && (
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Building2 className="h-3 w-3" />
                              {lead.company}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Signal trigger reason */}
                    {lead?.signal_reason && (
                      <div className="rounded-md border border-primary/15 bg-primary/[0.04] px-3 py-2">
                        <div className="text-[9px] font-semibold uppercase tracking-wider text-primary mb-0.5">
                          Triggering Signal
                        </div>
                        <p className="text-[11px] text-foreground leading-snug">{lead.signal_reason}</p>
                        {lead.source_name && (
                          <p className="text-[10px] text-muted-foreground mt-1">Source: {lead.source_name}</p>
                        )}
                      </div>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {isEditing ? (
                      <>
                        <div className="space-y-1">
                          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Subject</label>
                          <Input
                            value={subject}
                            onChange={(e) => setValue(draft.id, "subject", e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Body</label>
                          <Textarea
                            value={body}
                            onChange={(e) => setValue(draft.id, "body", e.target.value)}
                            className="text-xs min-h-[180px] leading-relaxed"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="space-y-2">
                        <div className="text-xs font-medium">{subject || <span className="text-muted-foreground italic">No subject</span>}</div>
                        <div className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed border rounded-md p-3 bg-muted/30 max-h-48 overflow-y-auto">
                          {body || <span className="italic">Empty draft</span>}
                        </div>
                      </div>
                    )}

                    <ComplianceFooter />

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-[11px] gap-1"
                          onClick={() => setEditingId(isEditing ? null : draft.id)}
                        >
                          {isEditing ? <><Check className="h-3 w-3" /> Done editing</> : <><Edit3 className="h-3 w-3" /> Edit</>}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-[11px] gap-1 text-muted-foreground"
                          onClick={() => setDismissed((s) => new Set(s).add(draft.id))}
                        >
                          <X className="h-3 w-3" /> Dismiss
                        </Button>
                      </div>
                      <Button
                        size="sm"
                        className="h-7 text-[11px] gap-1"
                        onClick={() => handleApproveSend({ draft, lead })}
                        disabled={sending === draft.id || !draft.recipient_email}
                      >
                        <Send className="h-3 w-3" />
                        {sending === draft.id ? "Sending…" : "Approve & Send"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </CRMLayout>
  );
}

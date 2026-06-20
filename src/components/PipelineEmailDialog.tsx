import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sparkles, Send, Loader2, Eye, Pencil, Save, FolderOpen, Trash2, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";

export interface PipelineEmailContext {
  advisorName?: string;
  advisorEmail?: string;
  firmName?: string;
  fund?: string;
  stage?: string;
  amount?: string;
  allRecipients?: { email: string; name: string }[];
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context: PipelineEmailContext | null;
}

interface DraftRow {
  id: string;
  recipient_email: string | null;
  recipient_name: string | null;
  firm_name: string | null;
  fund: string | null;
  stage: string | null;
  amount: string | null;
  subject: string | null;
  body: string | null;
  tone: string | null;
  custom_prompt: string | null;
  updated_at: string;
}

const TONES = ["Warm intro", "Follow-up", "Re-engage", "Commitment nudge", "Thank you"];

export function PipelineEmailDialog({ open, onOpenChange, context }: Props) {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [tone, setTone] = useState<string>("Follow-up");
  const [customPrompt, setCustomPrompt] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [draftId, setDraftId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DraftRow[]>([]);
  const [loadingDrafts, setLoadingDrafts] = useState(false);
  const [draftsOpen, setDraftsOpen] = useState(false);

  const loadDrafts = useCallback(async () => {
    if (!context) return;
    setLoadingDrafts(true);
    try {
      let q = supabase.from("email_drafts").select("*").order("updated_at", { ascending: false }).limit(25);
      if (context.advisorEmail) {
        q = q.eq("recipient_email", context.advisorEmail);
      } else if (context.firmName) {
        q = q.eq("firm_name", context.firmName);
      }
      const { data, error } = await q;
      if (error) throw error;
      setDrafts((data ?? []) as DraftRow[]);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load drafts");
    } finally {
      setLoadingDrafts(false);
    }
  }, [context]);

  useEffect(() => {
    if (open && context) {
      const allEmails = context.allRecipients?.map((r) => r.email).filter(Boolean);
      setTo(allEmails?.join(", ") ?? context.advisorEmail ?? "");
      setSubject("");
      setBody("");
      setCustomPrompt("");
      setDraftId(null);
      setTone(context.stage === "Prospecting" ? "Warm intro"
        : context.stage === "Committed" ? "Commitment nudge"
        : "Follow-up");
      setTab("edit");
      loadDrafts();
    }
  }, [open, context, loadDrafts]);


  if (!context) return null;

  const isAll = (context.allRecipients?.length ?? 0) > 1;
  const firstName = isAll
    ? ((context.allRecipients?.[0]?.name ?? "").split(" ")[0] || "team")
    : (context.advisorName ?? "").split(" ")[0];

  const handleDraft = async () => {
    setDrafting(true);
    try {
      const stage = context.stage ?? "Prospecting";
      const isRelationship = stage === "Active Client";

      const toneIntent: Record<string, string> = {
        "Warm intro": isRelationship
          ? "A brief, warm re-introduction to the relationship. Say you wanted to personally say hello and stay close. No ask beyond making sure they have a direct line to you."
          : "First or very early touch. Brief, friendly introduction. Soft ask for a short intro call. No pressure.",
        "Follow-up": isRelationship
          ? "Pick up from your last conversation or recent activity. Restate the open thread (or simply 'wanted to circle back') and propose a concrete next step — a quick call, a portfolio review, or answering any open questions."
          : "Pick up from a prior conversation. Restate the open thread and propose a concrete, specific next step.",
        "Re-engage": isRelationship
          ? "Acknowledge it's been a while since you last connected. No guilt, no long apology. Offer a light, relevant reason to reconnect (mid-year check-in, portfolio refresh, market update) and a low-friction ask — 15 minutes when convenient."
          : "Acknowledge time has passed since last contact. No guilt. Give a light, relevant reason to reconnect and a low-friction ask.",
        "Commitment nudge": isRelationship
          ? "Gently confirm the next step you discussed (allocation, paperwork, follow-on, intro to a colleague). Keep momentum, make it easy to say yes, do not pressure."
          : "They've signaled intent. Confirm the next step, keep momentum, clear but not pushy CTA.",
        "Thank you": isRelationship
          ? "Pure appreciation. Thank them for the partnership / recent meeting / continued trust. Reinforce the relationship. No ask, no next step required."
          : "Pure appreciation. Thank them. Reinforce the relationship. No ask.",
      };

      const recipientLabel = isAll
        ? `the advisors at ${context.firmName ?? "their firm"}`
        : (context.advisorName ?? "the advisor");

      const relationshipGuardrails = `These are EXISTING CLIENTS / their advisor team — this is relationship management, not prospecting. Do NOT pitch, sell, or introduce the platform. Do NOT mention Signl, "intelligent layer," products, funds, strategies, performance, or platform capabilities. Write the way a senior relationship manager would to a long-standing client: personal, concise, human.`;

      const prospectGuardrails = `This is brand / relationship outreach to a prospect. Do NOT mention any specific fund, strategy, product, or performance number. You MAY reference Signl lightly at a brand level as "the intelligent layer" for advisors, but tone takes priority over branding.`;

      const instruction = `Write a ${tone} email to ${recipientLabel} at ${context.firmName ?? "their firm"}.

Tone: ${tone}
Tone definition (follow exactly — this controls structure, length, and the ask): ${toneIntent[tone] ?? toneIntent["Follow-up"]}

Context: ${isRelationship ? `Active client relationship at ${context.firmName ?? "this firm"}.` : `Pipeline stage: ${stage}.`}

${isRelationship ? relationshipGuardrails : prospectGuardrails}

${customPrompt ? `Additional guidance from the sender: ${customPrompt}` : "Keep it concise, warm, and human. One clear (or no) ask consistent with the tone."}`;

      const { data, error } = await supabase.functions.invoke("draft-compose-email", {
        body: {
          prompt: instruction,
          recipientName: firstName || undefined,
          recipientEmail: to || undefined,
          currentSubject: subject || undefined,
          currentBody: body || undefined,
          tone,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (data?.subject) setSubject(data.subject);
      if (data?.body) setBody(data.body);
      setTab("preview");
      toast.success("Draft ready");
    } catch (e: any) {
      toast.error(e?.message || "Failed to draft email");
    } finally {
      setDrafting(false);
    }
  };

  const handleSend = async () => {
    if (!to.trim() || !subject.trim() || !body.trim()) {
      toast.error("Please fill in recipient, subject, and body");
      return;
    }
    setSending(true);
    try {
      const html = body
        .split("\n\n")
        .map((p) => `<p style="margin:0 0 12px 0;">${p.replace(/\n/g, "<br/>")}</p>`)
        .join("");
      const toList = to.split(",").map((e) => e.trim()).filter(Boolean);
      const { data, error } = await supabase.functions.invoke("send-email", {
        body: {
          to: toList.length > 1 ? toList : to.trim(),
          subject: subject.trim(),
          text: body,
          html,
          recipientName: firstName || undefined,
        },
      });
      if (error) throw error;
      if (data && data.success === false) throw new Error(data.error || "Send failed");
      toast.success(`Email sent to ${toList.join(", ")}`);
      if (draftId) {
        await supabase.from("email_drafts").delete().eq("id", draftId);
      }
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message || "Failed to send email");
    } finally {
      setSending(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!subject.trim() && !body.trim()) {
      toast.error("Nothing to save — add a subject or body first");
      return;
    }
    setSaving(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error("Not signed in");

      const payload = {
        user_id: userId,
        recipient_email: to || null,
        recipient_name: context.advisorName ?? null,
        firm_name: context.firmName ?? null,
        fund: context.fund ?? null,
        stage: context.stage ?? null,
        amount: context.amount ?? null,
        subject: subject || null,
        body: body || null,
        tone,
        custom_prompt: customPrompt || null,
      };

      if (draftId) {
        const { error } = await supabase.from("email_drafts").update(payload).eq("id", draftId);
        if (error) throw error;
        toast.success("Draft updated");
      } else {
        const { data, error } = await supabase.from("email_drafts").insert(payload).select("id").single();
        if (error) throw error;
        if (data?.id) setDraftId(data.id);
        toast.success("Draft saved");
      }
      loadDrafts();
    } catch (e: any) {
      toast.error(e?.message || "Failed to save draft");
    } finally {
      setSaving(false);
    }
  };

  const handleLoadDraft = (d: DraftRow) => {
    setDraftId(d.id);
    setTo(d.recipient_email ?? "");
    setSubject(d.subject ?? "");
    setBody(d.body ?? "");
    setTone(d.tone ?? "Follow-up");
    setCustomPrompt(d.custom_prompt ?? "");
    setTab("edit");
    setDraftsOpen(false);
    toast.success("Draft loaded");
  };

  const handleDeleteDraft = async (id: string) => {
    try {
      const { error } = await supabase.from("email_drafts").delete().eq("id", id);
      if (error) throw error;
      if (id === draftId) setDraftId(null);
      setDrafts((prev) => prev.filter((d) => d.id !== id));
      toast.success("Draft deleted");
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete draft");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <DialogTitle>
                {isAll
                  ? `Email ${context.allRecipients?.length} advisors at ${context.firmName ?? "firm"}`
                  : `Email ${context.advisorName ?? "advisor"}`}
              </DialogTitle>
              <DialogDescription>
                {context.firmName} · {context.fund} · {context.stage}
                {draftId && <span className="ml-2 text-primary">· editing saved draft</span>}
              </DialogDescription>
            </div>
            <Popover open={draftsOpen} onOpenChange={setDraftsOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 shrink-0">
                  <FolderOpen className="h-3.5 w-3.5" />
                  Drafts {drafts.length > 0 && <span className="text-[10px] text-muted-foreground">({drafts.length})</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-96 p-0" align="end">
                <div className="p-2 border-b text-xs font-medium text-muted-foreground">
                  Saved drafts for this contact
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {loadingDrafts ? (
                    <div className="p-4 text-xs text-muted-foreground text-center">Loading…</div>
                  ) : drafts.length === 0 ? (
                    <div className="p-4 text-xs text-muted-foreground text-center">No saved drafts yet</div>
                  ) : (
                    drafts.map((d) => (
                      <div key={d.id} className="group flex items-start gap-2 p-2 hover:bg-accent border-b last:border-b-0">
                        <button
                          onClick={() => handleLoadDraft(d)}
                          className="flex-1 text-left min-w-0"
                        >
                          <div className="flex items-center gap-1.5">
                            <div className="text-xs font-medium truncate">
                              {d.subject || <em className="text-muted-foreground">No subject</em>}
                            </div>
                            {d.id === draftId && <Check className="h-3 w-3 text-primary shrink-0" />}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {d.body?.slice(0, 80) || "—"}
                          </div>
                          <div className="text-[10px] text-muted-foreground mt-0.5">
                            {formatDistanceToNow(new Date(d.updated_at), { addSuffix: true })}
                            {d.tone && ` · ${d.tone}`}
                          </div>
                        </button>
                        <button
                          onClick={() => handleDeleteDraft(d.id)}
                          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity shrink-0 p-1"
                          title="Delete draft"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </DialogHeader>


        <div className="space-y-4 py-2">
          <div>
            <Label htmlFor="to">To</Label>
            <Input id="to" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="name@firm.com" />
          </div>

          <div className="rounded-md border bg-muted/30 p-3 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">AI compose</span>
            </div>
            <div>
              <Label className="text-xs">Tone / intent</Label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                      tone === t ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-accent border-border"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Optional context (e.g. 'reference our call last Tuesday, mention $5M minimum')"
              rows={2}
            />
            <Button onClick={handleDraft} disabled={drafting} size="sm" variant="secondary" className="w-full">
              {drafting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Drafting…</> : <><Sparkles className="h-4 w-4 mr-2" />Draft with AI</>}
            </Button>
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as "edit" | "preview")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="edit"><Pencil className="h-3 w-3 mr-1.5" />Edit</TabsTrigger>
              <TabsTrigger value="preview"><Eye className="h-3 w-3 mr-1.5" />Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="edit" className="space-y-3 mt-3">
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="body">Body</Label>
                <Textarea id="body" value={body} onChange={(e) => setBody(e.target.value)} rows={10} />
              </div>
            </TabsContent>
            <TabsContent value="preview" className="mt-3">
              <div className="rounded-md border bg-card p-4 space-y-3">
                <div className="text-xs text-muted-foreground space-y-0.5 pb-2 border-b">
                  <div><span className="font-medium text-foreground">To:</span> {to || <em className="text-muted-foreground">no recipient</em>}</div>
                  <div><span className="font-medium text-foreground">Subject:</span> {subject || <em className="text-muted-foreground">no subject</em>}</div>
                </div>
                <div className="text-sm whitespace-pre-wrap leading-relaxed min-h-[180px]">
                  {body || <span className="text-muted-foreground italic">Draft with AI or type a body to preview…</span>}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="secondary" onClick={handleSaveDraft} disabled={saving}>
            {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving…</> : <><Save className="h-4 w-4 mr-2" />{draftId ? "Update draft" : "Save draft"}</>}
          </Button>
          <Button onClick={handleSend} disabled={sending || !to || !subject || !body}>
            {sending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sending…</> : <><Send className="h-4 w-4 mr-2" />Send</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

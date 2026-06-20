import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RecipientAutocomplete } from "@/components/RecipientAutocomplete";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ComplianceFooter } from "@/components/ComplianceFooter";
import { Progress } from "@/components/ui/progress";
import { Loader2, Check, Copy, AlertCircle, Eye, Send, Plus, X, Save, FileText, Trash2, Pencil, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface Recipient {
  name: string;
  email: string;
  firm: string;
}

interface SavedTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  email_style: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemName: string;
  itemLink: string;
  productName?: string;
}

export function CollateralSendModal({ open, onOpenChange, itemName, itemLink, productName }: Props) {
  const [recipients, setRecipients] = useState<Recipient[]>([{ name: "", email: "", firm: "" }]);
  const [subject, setSubject] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [sendProgress, setSendProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState<"form" | "preview" | "success">("form");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [emailStyle, setEmailStyle] = useState<"designed" | "classic">("designed");
  const [sentCount, setSentCount] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [editingPreview, setEditingPreview] = useState(false);
  const [editSubject, setEditSubject] = useState("");
  const [editBody, setEditBody] = useState("");
  const [regeneratingPreview, setRegeneratingPreview] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Template state
  const [templates, setTemplates] = useState<SavedTemplate[]>([]);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [templateName, setTemplateName] = useState("");
  const [showSaveAs, setShowSaveAs] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);

  const itemKey = (productName || itemName).toLowerCase().replace(/\s+/g, "-");

  // Load templates when modal opens
  useEffect(() => {
    if (open) {
      loadTemplates();
      const lowerName = itemName.toLowerCase();
      const isPortfolio = lowerName.includes("model") ||
        lowerName.includes("portfolio") ||
        lowerName.includes("harvesting") ||
        lowerName.includes("maximizer") ||
        lowerName.includes("allocation") ||
        lowerName.includes("income") ||
        lowerName.includes("conservative") ||
        lowerName.includes("moderate") ||
        lowerName.includes("aggressive") ||
        lowerName.includes("growth");
      setSubject(isPortfolio ? `Signl IR: ${itemName} Overview for Advisors` : itemName);
    } else {
      setRecipients([{ name: "", email: "", firm: "" }]);
      setNote("");
      setSending(false);
      setSendProgress({ current: 0, total: 0 });
      setError(null);
      setCopied(false);
      setStep("form");
      setPreviewHtml("");
      setEmailStyle("designed");
      setSentCount(0);
      setActiveTemplateId(null);
      setShowSaveAs(false);
      setTemplateName("");
    }
  }, [open, itemName]);

  useEffect(() => {
    if (previewHtml && iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) { doc.open(); doc.write(previewHtml); doc.close(); }
    }
  }, [previewHtml]);

  const loadTemplates = async () => {
    const { data } = await supabase
      .from("email_templates")
      .select("id, name, subject, body, email_style")
      .eq("item_key", itemKey)
      .order("updated_at", { ascending: false });
    if (data) setTemplates(data);
  };

  const loadTemplate = (tpl: SavedTemplate) => {
    setSubject(tpl.subject);
    setNote(tpl.body);
    setEmailStyle(tpl.email_style as "designed" | "classic");
    setActiveTemplateId(tpl.id);
    setShowSaveAs(false);
    toast.success(`Loaded template "${tpl.name}"`);
  };

  const handleSaveTemplate = async (nameOverride?: string) => {
    const saveName = nameOverride || templateName.trim();
    if (!saveName) {
      toast.error("Template name is required");
      return;
    }
    setSavingTemplate(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      let profileId: string | null = null;
      if (user?.id) {
        const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", user.id).single();
        profileId = profile?.id || null;
      }

      // Upsert by item_key + name
      const { data, error: upsertErr } = await supabase
        .from("email_templates")
        .upsert(
          {
            ...(activeTemplateId && saveName === templates.find(t => t.id === activeTemplateId)?.name
              ? { id: activeTemplateId }
              : {}),
            item_key: itemKey,
            name: saveName,
            subject,
            body: note,
            email_style: emailStyle,
            created_by: profileId,
          },
          { onConflict: "item_key,name" }
        )
        .select("id")
        .single();

      if (upsertErr) throw upsertErr;
      setActiveTemplateId(data.id);
      setShowSaveAs(false);
      setTemplateName("");
      await loadTemplates();
      toast.success(`Template "${saveName}" saved`);
    } catch (err: any) {
      toast.error(err.message || "Failed to save template");
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (tplId: string, tplName: string) => {
    const { error } = await supabase.from("email_templates").delete().eq("id", tplId);
    if (error) { toast.error("Failed to delete"); return; }
    if (activeTemplateId === tplId) {
      setActiveTemplateId(null);
    }
    await loadTemplates();
    toast.success(`Deleted "${tplName}"`);
  };

  const validRecipients = recipients.filter(r => r.name.trim() && r.email.trim());

  const updateRecipient = (index: number, field: keyof Recipient, value: string) => {
    setRecipients(prev => prev.map((r, i) => i === index ? { ...r, [field]: value } : r));
  };

  const addRecipient = () => {
    setRecipients(prev => [...prev, { name: "", email: "", firm: "" }]);
  };

  const removeRecipient = (index: number) => {
    if (recipients.length <= 1) return;
    setRecipients(prev => prev.filter((_, i) => i !== index));
  };

  const getSenderName = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        const { data: profile } = await supabase.from("profiles").select("full_name").eq("user_id", user.id).single();
        return profile?.full_name || undefined;
      }
    } catch { /* ignore */ }
    return undefined;
  };

  const handlePreview = async () => {
    if (validRecipients.length === 0) {
      setError("At least one recipient with name and email is required.");
      return;
    }
    setPreviewLoading(true);
    setError(null);
    try {
      const firstRecipient = validRecipients[0];
      const senderName = await getSenderName();
      const { data, error: fnError } = await supabase.functions.invoke("send_fund_update_hybrid", {
        body: {
          custom_link: itemLink,
          custom_name: itemName,
          custom_subject: subject.trim() || undefined,
          preview: true,
          recipient_name: firstRecipient.name.trim(),
          recipient_firm: firstRecipient.firm?.trim() || null,
          note: note.trim() || null,
          email_style: emailStyle,
          sender_name: senderName,
        },
      });
      if (fnError) { setError(fnError.message || "Failed to generate preview"); return; }
      if (data?.error) { setError(data.error); return; }
      setPreviewHtml(data.html);
      setStep("preview");
    } catch {
      setError("Network error generating preview");
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSend = async () => {
    setError(null);
    setSending(true);
    const toSend = validRecipients;
    setSendProgress({ current: 0, total: toSend.length });

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const profileId = user?.id;
      let senderProfileId: string | null = null;
      let senderName: string | undefined;
      if (profileId) {
        const { data: profile } = await supabase.from("profiles").select("id, full_name").eq("user_id", profileId).single();
        senderProfileId = profile?.id || null;
        senderName = profile?.full_name || undefined;
      }

      let successCount = 0;
      for (let i = 0; i < toSend.length; i++) {
        setSendProgress({ current: i + 1, total: toSend.length });
        const recipient = toSend[i];

        const { data, error: fnError } = await supabase.functions.invoke("send_fund_update_hybrid", {
          body: {
            custom_link: itemLink,
            custom_name: itemName,
            custom_subject: subject.trim() || undefined,
            recipient_name: recipient.name.trim(),
            recipient_email: recipient.email.trim(),
            recipient_firm: recipient.firm?.trim() || null,
            note: note.trim() || null,
            email_style: emailStyle,
            sender_name: senderName,
          },
        });
        if (fnError || data?.error) {
          console.error(`Failed to send to ${recipient.email}:`, fnError?.message || data?.error);
          continue;
        }

        if (senderProfileId) {
          await supabase.from("distributions").insert({
            product_name: productName || itemName,
            advisor_name: recipient.name.trim(),
            firm_name: recipient.email.trim(),
            sent_by: senderProfileId,
          });
        }
        successCount++;
      }

      setSentCount(successCount);
      if (successCount === 0) {
        setError("All sends failed. Please try again.");
      } else {
        setStep("success");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(itemLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (step === "success") {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Check className="w-5 h-5 text-emerald-600" /> Sent
            </DialogTitle>
            <DialogDescription>
              {itemName} sent to {sentCount} recipient{sentCount !== 1 ? "s" : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Link</Label>
              <div className="flex items-center gap-2">
                <Input readOnly value={itemLink} className="text-xs font-mono" />
                <Button variant="outline" size="sm" onClick={handleCopy} className="shrink-0 gap-1">
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
            <Button onClick={() => onOpenChange(false)} className="w-full">Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }


  const handleStartEditPreview = () => {
    setEditSubject(subject);
    setEditBody(note);
    setEditingPreview(true);
  };

  const handleAiAssist = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setError(null);
    try {
      const firstRecipient = validRecipients[0];
      const contextPrompt = `This email is sharing the marketing collateral piece "${itemName}"${productName ? ` (related to ${productName})` : ""}. The recipient will click a link to view it. Keep the body short (2-3 paragraphs), reference the piece by name, and end with a soft CTA inviting a reply or call. Do NOT describe this as a fund or include fund-specific risk language unless the piece itself is a fund report.\n\nWriter instruction: ${aiPrompt.trim()}`;
      const { data, error: fnError } = await supabase.functions.invoke("draft-compose-email", {
        body: {
          prompt: contextPrompt,
          recipientName: firstRecipient?.name || undefined,
          recipientEmail: firstRecipient?.email || undefined,
          currentSubject: editSubject || subject,
          currentBody: editBody || note,
        },
      });
      if (fnError) { setError(fnError.message || "AI assist failed"); return; }
      if (data?.error) { setError(data.error); return; }
      if (data?.subject) setEditSubject(data.subject);
      if (data?.body) setEditBody(data.body);
      toast.success("AI draft ready — review and click Apply Changes");
    } catch {
      setError("Network error contacting AI assist");
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyEdits = async () => {
    setSubject(editSubject);
    setNote(editBody);
    setRegeneratingPreview(true);
    setError(null);
    try {
      const firstRecipient = validRecipients[0];
      const senderName = await getSenderName();
      const { data, error: fnError } = await supabase.functions.invoke("send_fund_update_hybrid", {
        body: {
          custom_link: itemLink,
          custom_name: itemName,
          custom_subject: editSubject.trim() || undefined,
          preview: true,
          recipient_name: firstRecipient.name.trim(),
          recipient_firm: firstRecipient.firm?.trim() || null,
          note: editBody.trim() || null,
          email_style: emailStyle,
          sender_name: senderName,
        },
      });
      if (fnError) { setError(fnError.message || "Failed to regenerate"); return; }
      if (data?.error) { setError(data.error); return; }
      setPreviewHtml(data.html);
      setEditingPreview(false);
    } catch {
      setError("Network error regenerating preview");
    } finally {
      setRegeneratingPreview(false);
    }
  };

  if (step === "preview") {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" /> Email Preview — {itemName}
            </DialogTitle>
            <DialogDescription>
              Review the email before sending to {validRecipients.length} recipient{validRecipients.length !== 1 ? "s" : ""}.
              {validRecipients.length > 1 && " Each will receive a personalized greeting."}
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="flex items-start gap-2 text-sm text-destructive bg-destructive/10 rounded-md p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => { setStep("form"); setEditingPreview(false); }}>← Back</Button>
                <Button
                  variant={editingPreview ? "default" : "outline"}
                  size="sm"
                  className="gap-1.5"
                  onClick={() => editingPreview ? setEditingPreview(false) : handleStartEditPreview()}
                >
                  {editingPreview ? <Eye className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                  {editingPreview ? "Preview" : "Edit"}
                </Button>
              </div>
              <div className="flex items-center gap-3">
                {sending && (
                  <span className="text-xs text-muted-foreground">
                    Sending {sendProgress.current} of {sendProgress.total}…
                  </span>
                )}
                {editingPreview && (
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={handleApplyEdits} disabled={regeneratingPreview}>
                    {regeneratingPreview ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    Apply Changes
                  </Button>
                )}
                <Button size="sm" className="gap-1.5" onClick={handleSend} disabled={sending || editingPreview}>
                  {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Send{validRecipients.length > 1 ? ` to ${validRecipients.length}` : ""}
                </Button>
              </div>
            </div>
            {sending && sendProgress.total > 1 && (
              <Progress value={(sendProgress.current / sendProgress.total) * 100} className="h-1.5" />
            )}

            {editingPreview ? (
              <div className="space-y-4 border border-border rounded-lg p-4 bg-muted/30">
                <div className="space-y-2 rounded-md border border-primary/30 bg-primary/5 p-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    <Label className="text-xs font-semibold text-primary">AI Mail Assist</Label>
                  </div>
                  <Textarea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    rows={2}
                    className="text-xs bg-background"
                    placeholder={`e.g., Warm intro for ${validRecipients[0]?.name || "advisor"} — emphasize that this is the SGNL platform pitch, not a fund. Mention the 3 channels (advisors, HNW, institutional).`}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Rewrite — platform pitch, not a fund",
                      "Shorter, more punchy",
                      "Add a soft ask for 15-min intro call",
                    ].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setAiPrompt(s)}
                        className="text-[10px] px-2 py-0.5 rounded-md border border-border bg-background hover:bg-secondary text-foreground/80"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <Button size="sm" className="h-7 text-[11px] gap-1.5" onClick={handleAiAssist} disabled={aiLoading || !aiPrompt.trim()}>
                      {aiLoading ? <><Loader2 className="h-3 w-3 animate-spin" /> Drafting…</> : <><Sparkles className="h-3 w-3" /> {editBody ? "Refine with AI" : "Generate with AI"}</>}
                    </Button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Subject Line</Label>
                  <Input value={editSubject} onChange={(e) => setEditSubject(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Email Body / Note</Label>
                  <Textarea
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                    rows={8}
                    className="text-sm"
                    placeholder="Edit the email body copy…"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Click "Apply Changes" to regenerate the preview with your edits.</p>
              </div>
            ) : (
              <div className="border border-border rounded-lg overflow-hidden bg-muted/30">
                <div className="px-4 py-2.5 bg-muted/50 border-b border-border">
                  <p className="text-xs text-muted-foreground">Subject</p>
                  <p className="text-sm font-medium text-foreground">{subject || itemName}</p>
                </div>
                <iframe
                  ref={iframeRef}
                  title="Email Preview"
                  className="w-full border-0"
                  style={{ height: "560px" }}
                  sandbox="allow-same-origin"
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Send Collateral</DialogTitle>
          <DialogDescription>
            Email {itemName} with a direct link. Add multiple recipients for batch sending.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {error && (
            <div className="flex items-start gap-2 text-sm text-destructive bg-destructive/10 rounded-md p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
            </div>
          )}

          {/* Template selector */}
          {templates.length > 0 && (
            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1.5">
                <FileText className="w-3 h-3" /> Saved Templates
              </Label>
              <div className="flex flex-wrap gap-1.5">
                {templates.map(tpl => (
                  <div key={tpl.id} className="flex items-center gap-0.5">
                    <Button
                      type="button"
                      size="sm"
                      variant={activeTemplateId === tpl.id ? "default" : "outline"}
                      className="text-xs h-7 px-2.5"
                      onClick={() => loadTemplate(tpl)}
                    >
                      {tpl.name}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteTemplate(tpl.id, tpl.name)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1">
            <Label className="text-xs">Subject Line</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Email subject line…" />
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Recipients</Label>
            {recipients.map((recipient, index) => (
              <div key={index} className="flex items-center gap-2">
                <RecipientAutocomplete
                  name={recipient.name}
                  email={recipient.email}
                  onSelect={(name, email, firm) => {
                    setRecipients(prev => prev.map((r, i) => i === index ? { name, email, firm: firm || "" } : r));
                  }}
                  onNameChange={(value) => updateRecipient(index, "name", value)}
                  onEmailChange={(value) => updateRecipient(index, "email", value)}
                />
                {recipients.length > 1 && (
                  <Button variant="ghost" size="icon" className="shrink-0 h-9 w-9" onClick={() => removeRecipient(index)}>
                    <X className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            ))}
            <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={addRecipient}>
              <Plus className="w-3 h-3" /> Add Recipient
            </Button>
          </div>

          <div className="space-y-1">
            <Label htmlFor="collNote" className="text-xs">Email Body / Note</Label>
            <Textarea id="collNote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add your email copy here… (leave blank for AI-generated)" rows={4} />
            <ComplianceFooter />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Email Style</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={emailStyle === "designed" ? "default" : "outline"}
                onClick={() => setEmailStyle("designed")}
                className="flex-1 text-xs"
              >
                Designed
              </Button>
              <Button
                type="button"
                size="sm"
                variant={emailStyle === "classic" ? "default" : "outline"}
                onClick={() => setEmailStyle("classic")}
                className="flex-1 text-xs"
              >
                Classic
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {emailStyle === "designed" ? "Branded template with styled header and CTA button." : "Plain text-style email — clean, no branding, like a colleague forwarding a link."}
            </p>
          </div>

          {/* Save template controls */}
          <div className="border border-border rounded-lg p-3 bg-muted/20 space-y-2">
            <div className="flex items-center gap-2">
              {activeTemplateId && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs"
                  onClick={() => {
                    const tpl = templates.find(t => t.id === activeTemplateId);
                    if (tpl) handleSaveTemplate(tpl.name);
                  }}
                  disabled={savingTemplate}
                >
                  {savingTemplate ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                  Update "{templates.find(t => t.id === activeTemplateId)?.name}"
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={() => setShowSaveAs(!showSaveAs)}
              >
                <Plus className="w-3 h-3" /> Save as Template
              </Button>
            </div>
            {showSaveAs && (
              <div className="flex gap-2">
                <Input
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="Template name (e.g. Conservative Intro)"
                  className="h-8 text-xs"
                  onKeyDown={(e) => { if (e.key === "Enter") handleSaveTemplate(); }}
                />
                <Button
                  type="button"
                  size="sm"
                  className="h-8 text-xs gap-1"
                  onClick={() => handleSaveTemplate()}
                  disabled={savingTemplate || !templateName.trim()}
                >
                  {savingTemplate ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                  Save
                </Button>
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={previewLoading} className="flex-1">Cancel</Button>
            <Button onClick={handlePreview} disabled={previewLoading} className="flex-1 gap-2">
              {previewLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
              Preview Email
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

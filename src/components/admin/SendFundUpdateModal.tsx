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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Loader2, Check, Copy, AlertCircle, Eye, Pencil, RefreshCw, ArrowLeft, Send, Plus, X } from "lucide-react";

interface Recipient {
  name: string;
  email: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fundId: string;
  fundName: string;
}

interface SuccessResult {
  sentCount: number;
  lastShareUrl?: string;
}

type Step = "form" | "preview" | "success";

export function SendFundUpdateModal({ open, onOpenChange, fundId, fundName }: Props) {
  const [recipients, setRecipients] = useState<Recipient[]>([{ name: "", email: "" }]);
  const [expiresInDays, setExpiresInDays] = useState("14");
  const [note, setNote] = useState("");

  const [step, setStep] = useState<Step>("form");
  const [sending, setSending] = useState(false);
  const [sendProgress, setSendProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessResult | null>(null);
  const [copied, setCopied] = useState(false);

  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [strategyDescription, setStrategyDescription] = useState("");
  const [fundHighlights, setFundHighlights] = useState<string[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!open) {
      setRecipients([{ name: "", email: "" }]); setExpiresInDays("14");
      setNote(""); setStep("form"); setSending(false); setError(null);
      setSuccess(null); setCopied(false); setPreviewHtml(""); setEditMode(false);
      setStrategyDescription(""); setFundHighlights([]);
      setSendProgress({ current: 0, total: 0 });
    }
  }, [open]);

  useEffect(() => {
    if (previewHtml && iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) { doc.open(); doc.write(previewHtml); doc.close(); }
    }
  }, [previewHtml]);

  const validRecipients = recipients.filter(r => r.name.trim() && r.email.trim());

  const updateRecipient = (index: number, field: keyof Recipient, value: string) => {
    setRecipients(prev => prev.map((r, i) => i === index ? { ...r, [field]: value } : r));
  };

  const addRecipient = () => {
    setRecipients(prev => [...prev, { name: "", email: "" }]);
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

  const fetchPreview = async (overrides?: { strategy_description_override: string; fund_highlights_override: string[] }) => {
    setPreviewLoading(true);
    setError(null);
    try {
      const firstRecipient = validRecipients[0];
      const senderName = await getSenderName();
      const { data, error: fnError } = await supabase.functions.invoke("send_fund_update_hybrid", {
        body: {
          fund_report_id: fundId,
          preview: true,
          recipient_name: firstRecipient?.name.trim() || null,
          note: note.trim() || null,
          sender_name: senderName,
          ...overrides,
        },
      });
      if (fnError) { setError(fnError.message || "Failed to generate preview"); return; }
      if (data?.error) { setError(data.error); return; }
      setPreviewHtml(data.html);
      setStrategyDescription(data.strategy_description || "");
      setFundHighlights(data.fund_highlights || []);
      setStep("preview");
    } catch {
      setError("Network error generating preview");
    } finally {
      setPreviewLoading(false);
    }
  };

  const regenerateWithEdits = async () => {
    setRegenerating(true);
    setError(null);
    try {
      const firstRecipient = validRecipients[0];
      const senderName = await getSenderName();
      const { data, error: fnError } = await supabase.functions.invoke("send_fund_update_hybrid", {
        body: {
          fund_report_id: fundId,
          preview: true,
          recipient_name: firstRecipient?.name.trim() || null,
          note: note.trim() || null,
          strategy_description_override: strategyDescription,
          fund_highlights_override: fundHighlights,
          sender_name: senderName,
        },
      });
      if (fnError) { setError(fnError.message || "Failed to regenerate"); return; }
      if (data?.error) { setError(data.error); return; }
      setPreviewHtml(data.html);
      setEditMode(false);
    } catch {
      setError("Network error regenerating preview");
    } finally {
      setRegenerating(false);
    }
  };

  const handlePreview = () => {
    if (validRecipients.length === 0) {
      setError("At least one recipient with name and email is required.");
      return;
    }
    setError(null);
    fetchPreview();
  };

  const handleSend = async () => {
    setError(null);
    setSending(true);
    const toSend = validRecipients;
    setSendProgress({ current: 0, total: toSend.length });

    try {
      let successCount = 0;
      let lastShareUrl = "";
      const senderName = await getSenderName();

      for (let i = 0; i < toSend.length; i++) {
        setSendProgress({ current: i + 1, total: toSend.length });
        const recipient = toSend[i];

        const sendBody: Record<string, unknown> = {
          fund_report_id: fundId,
          recipient_name: recipient.name.trim(),
          recipient_email: recipient.email.trim(),
          expires_in_days: parseInt(expiresInDays),
          note: note.trim() || null,
          sender_name: senderName,
        };
        if (strategyDescription) sendBody.strategy_description_override = strategyDescription;
        if (fundHighlights.length > 0) sendBody.fund_highlights_override = fundHighlights;

        const { data, error: fnError } = await supabase.functions.invoke("send_fund_update_hybrid", { body: sendBody });
        if (fnError || data?.error) {
          console.error(`Failed to send to ${recipient.email}:`, fnError?.message || data?.error);
          continue;
        }
        if (data?.share_url) lastShareUrl = data.share_url;
        successCount++;
      }

      if (successCount === 0) {
        setError("All sends failed. Please try again.");
      } else {
        setSuccess({ sentCount: successCount, lastShareUrl });
        setStep("success");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleCopy = () => {
    if (success?.lastShareUrl) {
      navigator.clipboard.writeText(success.lastShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const updateHighlight = (index: number, value: string) => {
    setFundHighlights((prev) => prev.map((h, i) => (i === index ? value : h)));
  };

  // ─── SUCCESS ───
  if (step === "success" && success) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Check className="w-5 h-5 text-emerald-600" /> Sent
            </DialogTitle>
            <DialogDescription>
              {fundName} sent to {success.sentCount} recipient{success.sentCount !== 1 ? "s" : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            {success.lastShareUrl && (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Last Share Link</Label>
                <div className="flex items-center gap-2">
                  <Input readOnly value={success.lastShareUrl} className="text-xs font-mono" />
                  <Button variant="outline" size="sm" onClick={handleCopy} className="shrink-0 gap-1">
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              </div>
            )}
            <Button onClick={() => onOpenChange(false)} className="w-full">Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // ─── PREVIEW ───
  if (step === "preview") {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" /> Email Preview — {fundName}
            </DialogTitle>
            <DialogDescription>
              Review the AI-generated email. {validRecipients.length > 1
                ? `Will send individually to ${validRecipients.length} recipients. Each gets a personalized greeting.`
                : `Send to ${validRecipients[0]?.email}.`}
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
                <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => { setStep("form"); setEditMode(false); }}>
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </Button>
                <Button
                  variant={editMode ? "default" : "outline"}
                  size="sm"
                  className="gap-1.5"
                  onClick={() => setEditMode(!editMode)}
                >
                  {editMode ? <Eye className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                  {editMode ? "Preview" : "Edit Content"}
                </Button>
              </div>
              <div className="flex items-center gap-2">
                {sending && sendProgress.total > 0 && (
                  <span className="text-xs text-muted-foreground">
                    Sending {sendProgress.current} of {sendProgress.total}…
                  </span>
                )}
                {editMode && (
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={regenerateWithEdits} disabled={regenerating}>
                    {regenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    Apply Changes
                  </Button>
                )}
                <Button size="sm" className="gap-1.5" onClick={handleSend} disabled={sending || editMode}>
                  {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Send{validRecipients.length > 1 ? ` to ${validRecipients.length}` : ""}
                </Button>
              </div>
            </div>

            {sending && sendProgress.total > 1 && (
              <Progress value={(sendProgress.current / sendProgress.total) * 100} className="h-1.5" />
            )}

            {editMode ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Strategy Description</Label>
                  <Textarea
                    value={strategyDescription}
                    onChange={(e) => setStrategyDescription(e.target.value)}
                    rows={4}
                    className="text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Fund Highlights</Label>
                  {fundHighlights.map((highlight, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-xs text-muted-foreground mt-2.5 shrink-0">{i + 1}.</span>
                      <Input
                        value={highlight}
                        onChange={(e) => updateHighlight(i, e.target.value)}
                        className="text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="border border-border rounded-lg overflow-hidden bg-muted/30">
                <iframe
                  ref={iframeRef}
                  title="Email Preview"
                  className="w-full border-0"
                  style={{ height: "600px" }}
                  sandbox="allow-same-origin"
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // ─── FORM (Step 1) ───
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Send Fund Update</DialogTitle>
          <DialogDescription>
            Email + secure share link — {fundName}. Add multiple recipients for batch sending.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {error && (
            <div className="flex items-start gap-2 text-sm text-destructive bg-destructive/10 rounded-md p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-xs">Recipients</Label>
            {recipients.map((recipient, index) => (
              <div key={index} className="flex items-center gap-2">
                <RecipientAutocomplete
                  name={recipient.name}
                  email={recipient.email}
                  onSelect={(name, email) => {
                    setRecipients(prev => prev.map((r, i) => i === index ? { name, email } : r));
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
            <Label className="text-xs">Share link expiry</Label>
            <Select value={expiresInDays} onValueChange={setExpiresInDays}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="14">14 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="note" className="text-xs">Optional message</Label>
            <Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a personal note…" rows={2} />
            <ComplianceFooter />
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

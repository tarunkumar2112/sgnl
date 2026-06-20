import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface CollateralItem {
  title: string;
  description: string;
  href: string;
  category: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: CollateralItem | null;
}

const BASE_URL = typeof window !== "undefined" ? window.location.origin : "";

export function CollateralEmailDialog({ open, onOpenChange, item }: Props) {
  const [to, setTo] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [mode, setMode] = useState<"summary" | "general">("summary");
  const [customPrompt, setCustomPrompt] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [sending, setSending] = useState(false);

  const reset = () => {
    setTo(""); setRecipientName(""); setSubject(""); setBody("");
    setMode("summary"); setCustomPrompt("");
  };

  const handleClose = (open: boolean) => {
    if (!open) reset();
    onOpenChange(open);
  };

  const handleDraft = async () => {
    if (!item) return;
    setDrafting(true);
    try {
      const link = `${BASE_URL}${item.href}`;
      const instruction = mode === "summary"
        ? `Write a short outreach email introducing this Signl marketing piece to the recipient. Summarize what it covers in 2-3 sentences and invite them to view it.

Piece title: "${item.title}"
Category: ${item.category}
What it covers: ${item.description}
Link to share: ${link}

Include the link naturally in the body. ${customPrompt ? `Additional guidance: ${customPrompt}` : ""}`
        : `Write a brief, warm general marketing touchpoint email from Signl to the recipient. Mention that we have new marketing collateral available (including "${item.title}") and offer to share more. Include this link: ${link}.

${customPrompt ? `Additional guidance: ${customPrompt}` : ""}`;

      const { data, error } = await supabase.functions.invoke("draft-compose-email", {
        body: {
          prompt: instruction,
          recipientName: recipientName || undefined,
          recipientEmail: to || undefined,
          currentSubject: subject || undefined,
          currentBody: body || undefined,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (data?.subject) setSubject(data.subject);
      if (data?.body) setBody(data.body);
      toast.success("Draft ready");
    } catch (e: any) {
      toast.error(e?.message || "Failed to draft email");
    } finally {
      setDrafting(false);
    }
  };

  const handleSend = async () => {
    if (!item) return;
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
      const { data, error } = await supabase.functions.invoke("send-email", {
        body: {
          to: to.trim(),
          subject: subject.trim(),
          text: body,
          html,
          recipientName: recipientName || undefined,
        },
      });
      if (error) throw error;
      if (data && data.success === false) throw new Error(data.error || "Send failed");
      toast.success(`Email sent to ${to}`);
      handleClose(false);
    } catch (e: any) {
      toast.error(e?.message || "Failed to send email");
    } finally {
      setSending(false);
    }
  };

  if (!item) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Send: {item.title}</DialogTitle>
          <DialogDescription>
            Share this piece via email. Use the AI assistant to draft a summary or general note.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="to">Recipient email</Label>
              <Input id="to" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="name@firm.com" />
            </div>
            <div>
              <Label htmlFor="name">Recipient name (optional)</Label>
              <Input id="name" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="Jane" />
            </div>
          </div>

          <div className="rounded-md border bg-muted/30 p-3 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">AI assistant</span>
            </div>
            <RadioGroup value={mode} onValueChange={(v) => setMode(v as "summary" | "general")} className="space-y-1">
              <div className="flex items-start gap-2">
                <RadioGroupItem value="summary" id="m-sum" className="mt-1" />
                <Label htmlFor="m-sum" className="font-normal cursor-pointer">
                  <span className="font-medium">Summarize this deck</span>
                  <span className="block text-xs text-muted-foreground">Intro tailored to "{item.title}"</span>
                </Label>
              </div>
              <div className="flex items-start gap-2">
                <RadioGroupItem value="general" id="m-gen" className="mt-1" />
                <Label htmlFor="m-gen" className="font-normal cursor-pointer">
                  <span className="font-medium">General marketing note</span>
                  <span className="block text-xs text-muted-foreground">Brand-aligned touchpoint referencing the piece</span>
                </Label>
              </div>
            </RadioGroup>
            <Textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Optional: add context (e.g. 'mentioned this at the Miami conference')"
              rows={2}
            />
            <Button onClick={handleDraft} disabled={drafting} size="sm" variant="secondary" className="w-full">
              {drafting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Drafting…</> : <><Sparkles className="h-4 w-4 mr-2" />Draft with AI</>}
            </Button>
          </div>

          <div>
            <Label htmlFor="subject">Subject</Label>
            <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="body">Body</Label>
            <Textarea id="body" value={body} onChange={(e) => setBody(e.target.value)} rows={10} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleClose(false)}>Cancel</Button>
          <Button onClick={handleSend} disabled={sending}>
            {sending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sending…</> : <><Send className="h-4 w-4 mr-2" />Send</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

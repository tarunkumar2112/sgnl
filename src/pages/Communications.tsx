import { useState } from "react";
import { useLocation } from "react-router-dom";
import { CRMLayout } from "@/components/CRMLayout";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Mail, Eye, MousePointer, Package, Zap, X, FileText, Copy, Check, TrendingUp, Users, BarChart3, Sparkles, Loader2 } from "lucide-react";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { format } from "date-fns";
import { toast } from "sonner";
import { RecipientAutocomplete } from "@/components/RecipientAutocomplete";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmailTrackerPanel } from "@/components/EmailTrackerPanel";
import { AskSignlPanel } from "@/components/AskSignlPanel";


/* ── Hooks ── */

function useSendHistory() {
  return useQuery({
    queryKey: ["communications-history"],
    queryFn: async () => {
      const [deliveries, distributions] = await Promise.all([
        supabase
          .from("fund_update_deliveries")
          .select("id, recipient_name, recipient_email, status, email_status, open_count, click_count, created_at, fund_report_id")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("distributions")
          .select("id, advisor_name, firm_name, product_name, sent_at, sent_by")
          .order("sent_at", { ascending: false })
          .limit(100),
      ]);

      const fundSends = (deliveries.data ?? []).map((d) => ({
        id: d.id,
        type: "fund_update" as const,
        recipient: d.recipient_name,
        email: d.recipient_email,
        status: d.email_status || d.status,
        opens: d.open_count,
        clicks: d.click_count,
        sentAt: d.created_at,
      }));

      const collateralSends = (distributions.data ?? []).map((d) => ({
        id: d.id,
        type: "collateral" as const,
        recipient: d.advisor_name,
        email: "",
        status: "sent",
        opens: 0,
        clicks: 0,
        sentAt: d.sent_at,
        meta: { firm: d.firm_name, product: d.product_name },
      }));

      return [...fundSends, ...collateralSends].sort(
        (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
      );
    },
  });
}

type BlastAudience = "all" | "prospect_advisors" | "prospect_firms" | "client_advisors" | "client_firms" | "direct_clients" | "investors" | "family_offices";

function useAudienceCounts() {
  return useQuery({
    queryKey: ["blast-audience-counts"],
    queryFn: async () => {
      const [
        prospectAdvisors,
        prospectFirms,
        clientAdvisorIds,
        clientFirmIds,
        directClients,
        allInvestors,
        familyOffices,
      ] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true })
          .not("firm_id", "is", null).neq("email", ""),
        supabase.from("firm_executives").select("id", { count: "exact", head: true })
          .neq("email", ""),
        supabase.from("investors").select("advisor_id").not("advisor_id", "is", null),
        supabase.from("investors").select("firm_id").not("firm_id", "is", null),
        supabase.from("investors").select("id", { count: "exact", head: true })
          .eq("investor_type", "direct").neq("email", ""),
        supabase.from("investors").select("id", { count: "exact", head: true })
          .neq("email", ""),
        supabase.from("profiles").select("id", { count: "exact", head: true })
          .eq("contact_type", "family_office").neq("email", ""),
      ]);

      // For prospect advisors, we need to filter by firm status - use a separate query
      const { count: prospectAdvisorCount } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .not("firm_id", "is", null)
        .neq("email", "");

      const uniqueAdvisorIds = new Set((clientAdvisorIds.data ?? []).map(r => r.advisor_id));
      const uniqueFirmIds = new Set((clientFirmIds.data ?? []).map(r => r.firm_id));

      return {
        prospect_advisors: prospectAdvisorCount ?? 0,
        prospect_firms: prospectFirms.count ?? 0,
        client_advisors: uniqueAdvisorIds.size,
        client_firms: uniqueFirmIds.size,
        direct_clients: directClients.count ?? 0,
        investors: allInvestors.count ?? 0,
        family_offices: familyOffices.count ?? 0,
      };
    },
  });
}

function useBlastRecipients(audience: BlastAudience) {
  return useQuery({
    queryKey: ["blast-recipients", audience],
    queryFn: async () => {
      const recipients: { name: string; email: string }[] = [];

      // Prospect Advisors: profiles linked to firms with status 'Prospect'
      if (audience === "all" || audience === "prospect_advisors") {
        // Get prospect firm IDs first
        const { data: prospectFirms } = await supabase
          .from("firms")
          .select("id")
          .eq("status", "Prospect");
        const firmIds = (prospectFirms ?? []).map(f => f.id);
        if (firmIds.length > 0) {
          const { data } = await supabase
            .from("profiles")
            .select("full_name, email")
            .in("firm_id", firmIds)
            .neq("email", "");
          (data ?? []).forEach(r => recipients.push({ name: r.full_name, email: r.email }));
        }
      }

      // Prospect Firms: firm_executives for firms with status 'Prospect'
      if (audience === "all" || audience === "prospect_firms") {
        const { data: prospectFirms } = await supabase
          .from("firms")
          .select("id")
          .eq("status", "Prospect");
        const firmIds = (prospectFirms ?? []).map(f => f.id);
        if (firmIds.length > 0) {
          const { data } = await supabase
            .from("firm_executives")
            .select("full_name, email")
            .in("firm_id", firmIds)
            .neq("email", "");
          (data ?? []).forEach(r => recipients.push({ name: r.full_name, email: r.email! }));
        }
      }

      // Client Advisors: profiles whose id appears in investors.advisor_id
      if (audience === "all" || audience === "client_advisors") {
        const { data: investorAdvisors } = await supabase
          .from("investors")
          .select("advisor_id")
          .not("advisor_id", "is", null);
        const advisorIds = [...new Set((investorAdvisors ?? []).map(r => r.advisor_id!))];
        if (advisorIds.length > 0) {
          const { data } = await supabase
            .from("profiles")
            .select("full_name, email")
            .in("id", advisorIds)
            .neq("email", "");
          (data ?? []).forEach(r => recipients.push({ name: r.full_name, email: r.email }));
        }
      }

      // Client Firms: firm_executives for firms linked to investors
      if (audience === "all" || audience === "client_firms") {
        const { data: investorFirms } = await supabase
          .from("investors")
          .select("firm_id")
          .not("firm_id", "is", null);
        const firmIds = [...new Set((investorFirms ?? []).map(r => r.firm_id!))];
        if (firmIds.length > 0) {
          const { data } = await supabase
            .from("firm_executives")
            .select("full_name, email")
            .in("firm_id", firmIds)
            .neq("email", "");
          (data ?? []).forEach(r => recipients.push({ name: r.full_name, email: r.email! }));
        }
      }

      // Direct Clients
      if (audience === "all" || audience === "direct_clients") {
        const { data } = await supabase
          .from("investors")
          .select("full_name, email")
          .eq("investor_type", "direct")
          .neq("email", "");
        (data ?? []).forEach(r => recipients.push({ name: r.full_name, email: r.email }));
      }

      // All Investors
      if (audience === "investors") {
        const { data } = await supabase
          .from("investors")
          .select("full_name, email")
          .neq("email", "");
        (data ?? []).forEach(r => recipients.push({ name: r.full_name, email: r.email }));
      }

      // Family Offices (stored in profiles with contact_type='family_office')
      if (audience === "all" || audience === "family_offices") {
        const { data } = await supabase
          .from("profiles")
          .select("full_name, email")
          .eq("contact_type", "family_office")
          .neq("email", "");
        (data ?? []).forEach(r => recipients.push({ name: r.full_name, email: r.email }));
      }

      // Deduplicate by email
      const seen = new Set<string>();
      return recipients.filter((r) => {
        if (!r.email || seen.has(r.email.toLowerCase())) return false;
        seen.add(r.email.toLowerCase());
        return true;
      });
    },
  });
}

/* ── Component ── */

const Communications = () => {
  const location = useLocation();
  const queryClient = useQueryClient();
  const prefill = (location.state as any)?.prefill as {
    subject?: string;
    body?: string;
    to?: { name?: string; email: string };
    cc?: string[];
    bcc?: string[];
  } | undefined;

  const [composeOpen, setComposeOpen] = useState(!!prefill);
  const [recipientName, setRecipientName] = useState(prefill?.to?.name ?? "");
  const [recipientEmail, setRecipientEmail] = useState(prefill?.to?.email ?? "");
  const [ccEmails, setCcEmails] = useState<string>((prefill?.cc ?? []).join(", "));
  const [bccEmails, setBccEmails] = useState<string>((prefill?.bcc ?? []).join(", "));
  const [subject, setSubject] = useState(prefill?.subject ?? "");
  const [body, setBody] = useState(prefill?.body ?? "");
  const [copied, setCopied] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiDrafting, setAiDrafting] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const handleAiDraft = async () => {
    const p = aiPrompt.trim();
    if (!p) { toast.error("Tell the AI what to write."); return; }
    try {
      setAiDrafting(true);
      const { data, error } = await supabase.functions.invoke("draft-compose-email", {
        body: {
          prompt: p,
          recipientName,
          recipientEmail,
          currentSubject: subject,
          currentBody: body,
        },
      });
      if (error) { toast.error("AI draft failed: " + error.message); return; }
      if (data?.error) { toast.error(data.error); return; }
      if (data?.subject) setSubject(data.subject);
      if (data?.body) setBody(data.body);
      toast.success("Draft ready — review before sending.");
    } catch (err) {
      console.error(err);
      toast.error("AI draft failed.");
    } finally {
      setAiDrafting(false);
    }
  };



  // Email Blast state
  const [blastAudience, setBlastAudience] = useState<BlastAudience>("all");
  const [blastTitle, setBlastTitle] = useState("");
  const [blastMessage, setBlastMessage] = useState("");
  const [blastSending, setBlastSending] = useState(false);
  const [blastProgress, setBlastProgress] = useState<{ sent: number; total: number } | null>(null);

  const { data: history = [], isLoading, refetch } = useSendHistory();
  const { data: blastRecipients = [], isLoading: loadingRecipients } = useBlastRecipients(blastAudience);

  const parseAddressList = (s: string) =>
    s.split(/[,;\s]+/).map((e) => e.trim()).filter((e) => e && e.includes("@"));

  const handleSendEmail = async () => {
    if (!recipientEmail || !subject || !body) return;
    try {
      setSending(true);
      const ccList = parseAddressList(ccEmails);
      const bccList = parseAddressList(bccEmails);
      const { data, error } = await supabase.functions.invoke("send-email", {
        body: {
          to: recipientEmail,
          ...(ccList.length ? { cc: ccList } : {}),
          ...(bccList.length ? { bcc: bccList } : {}),
          subject,
          html: `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#333;">${body.replace(/\n/g, "<br/>")}</div>`,
        },
      });
      if (error) { toast.error("Send failed: " + error.message); return; }
      if (data?.error) { toast.error(data.error); return; }
      const extras = [
        ccList.length ? `${ccList.length} cc` : null,
        bccList.length ? `${bccList.length} bcc` : null,
      ].filter(Boolean).join(", ");
      toast.success(`Email sent to ${recipientName || recipientEmail}${extras ? ` (+${extras})` : ""}!`);
      setSubject("");
      setBody("");
      setRecipientName("");
      setRecipientEmail("");
      setCcEmails("");
      setBccEmails("");
      refetch();
    } catch (err) {
      toast.error("Something went wrong sending the email.");
      console.error(err);
    } finally {
      setSending(false);
    }
  };




  const handleSendBlast = async () => {
    if (!blastTitle || blastRecipients.length === 0) return;
    try {
      setBlastSending(true);
      setBlastProgress({ sent: 0, total: blastRecipients.length });

      const htmlBody = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#333;">
        <h2 style="color:#1B2C50;margin-bottom:16px;">${blastTitle}</h2>
        ${blastMessage ? `<p>${blastMessage.replace(/\n/g, "<br/>")}</p>` : ""}
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
        <p style="font-size:12px;color:#6b7280;">Signl IR — Smart Investments, Made Simple.</p>
      </div>`;

      let sentCount = 0;
      const batchSize = 5;

      for (let i = 0; i < blastRecipients.length; i += batchSize) {
        const batch = blastRecipients.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (r) => {
            try {
              await supabase.functions.invoke("send-email", {
                body: {
                  to: r.email,
                  subject: blastTitle,
                  html: htmlBody.replace("{{name}}", r.name),
                },
              });
              sentCount++;
            } catch { /* continue on individual failures */ }
          })
        );
        setBlastProgress({ sent: sentCount, total: blastRecipients.length });
      }

      toast.success(`Email blast sent to ${sentCount} of ${blastRecipients.length} recipients!`);
      setBlastTitle("");
      setBlastMessage("");
      setBlastProgress(null);
      refetch();
    } catch (err) {
      toast.error("Something went wrong sending the blast.");
      console.error(err);
    } finally {
      setBlastSending(false);
    }
  };

  const totalSent = history.length;
  const totalOpened = history.filter((h) => h.opens > 0).length;
  const totalClicked = history.filter((h) => h.clicks > 0).length;
  const fundUpdates = history.filter((h) => h.type === "fund_update").length;
  const collateral = history.filter((h) => h.type === "collateral").length;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label} copied`);
    setTimeout(() => setCopied(null), 2000);
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      sent: { variant: "secondary", label: "Sent" },
      delivered: { variant: "secondary", label: "Delivered" },
      opened: { variant: "default", label: "Opened" },
      clicked: { variant: "default", label: "Clicked" },
      bounced: { variant: "destructive", label: "Bounced" },
      failed: { variant: "destructive", label: "Failed" },
    };
    const cfg = map[status] ?? { variant: "outline" as const, label: status };
    return <Badge variant={cfg.variant} className="text-[10px] h-4 px-1.5">{cfg.label}</Badge>;
  };

  const { data: audienceCounts } = useAudienceCounts();

  const audienceLabels: Record<BlastAudience, string> = {
    all: "All Recipients",
    prospect_advisors: "Prospect Advisors",
    prospect_firms: "Prospect Firms",
    family_offices: "Family Offices",
    client_advisors: "Client Advisors",
    client_firms: "Client Firms",
    direct_clients: "Direct Clients",
    investors: "All Investors",
  };

  return (
    <CRMLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Communications</h1>
            <p className="text-muted-foreground text-xs mt-0.5">
              Unified send history across fund updates, collateral, and sequences
            </p>
          </div>
        </div>

        <AskSignlPanel />

        {/* Top-level tabs: Compose & Tracker */}
        <Tabs defaultValue="compose" className="w-full">
          <TabsList>
            <TabsTrigger value="compose" className="gap-1.5">
              <Send className="h-3.5 w-3.5" />Compose & Send
            </TabsTrigger>
            <TabsTrigger value="tracker" className="gap-1.5">
              <BarChart3 className="h-3.5 w-3.5" />Email Tracker
            </TabsTrigger>
          </TabsList>

          <TabsContent value="compose" className="space-y-6 mt-4">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: "Total Sent", value: totalSent, icon: Send },
            { label: "Opened", value: totalOpened, icon: Eye },
            { label: "Clicked", value: totalClicked, icon: MousePointer },
            { label: "Fund Updates", value: fundUpdates, icon: Mail },
            { label: "Collateral", value: collateral, icon: Package },
          ].map((s) => (
            <Card key={s.label} className="border-border/50">
              <CardContent className="p-3">
                <div className="flex items-center gap-2">
                  <s.icon className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</span>
                </div>
                <p className="text-lg font-semibold mt-1" style={{ fontFamily: "var(--font-display)" }}>
                  <AnimatedCounter end={s.value} />
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Compose Card */}
        {composeOpen && (
          <Card className="border-border/50 overflow-hidden">
            <div className="h-[2px]" style={{ background: "linear-gradient(90deg, #0f1729, #1B2C50, #3378BD)" }} />
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">Compose Email</CardTitle>
                  {prefill && (
                    <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                      Pre-filled from Collateral Creator
                    </Badge>
                  )}
                </div>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setComposeOpen(false)}>
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pb-4">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">To</label>
                <RecipientAutocomplete
                  name={recipientName}
                  email={recipientEmail}
                  onNameChange={setRecipientName}
                  onEmailChange={setRecipientEmail}
                  onSelect={(name, email) => { setRecipientName(name); setRecipientEmail(email); }}
                  namePlaceholder="Recipient name"
                  emailPlaceholder="recipient@email.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">CC <span className="text-muted-foreground/60 normal-case font-normal">(visible)</span></label>
                  <Input value={ccEmails} onChange={(e) => setCcEmails(e.target.value)} placeholder="colleague@firm.com" className="text-xs h-9" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">BCC <span className="text-muted-foreground/60 normal-case font-normal">(hidden)</span></label>
                  <Input value={bccEmails} onChange={(e) => setBccEmails(e.target.value)} placeholder="prospect1@…, prospect2@…" className="text-xs h-9" />
              </div>

              {/* AI Compose Helper */}
              <div className="rounded-lg border border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setAiOpen((v) => !v)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Draft with AI
                    <span className="text-[10px] font-normal text-muted-foreground">
                      {aiOpen ? "(hide)" : "— describe the email you want"}
                    </span>
                  </button>
                  {aiOpen && (subject || body) && (
                    <button
                      type="button"
                      onClick={() => { setSubject(""); setBody(""); }}
                      className="text-[10px] text-muted-foreground hover:text-foreground"
                    >
                      Clear draft
                    </button>
                  )}
                </div>
                {aiOpen && (
                  <div className="mt-2 space-y-2">
                    <Textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="e.g., Warm intro asking for a 20-min call to walk through the SGNL evergreen private credit strategy. Mention their RIA focus on retired physicians."
                      className="text-xs min-h-[70px] resize-none bg-background"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Cold intro to SGNL evergreen funds",
                        "Re-engage — haven't heard back in a few weeks",
                        "Share Q4 fund update + ask for feedback",
                        "Request a 15-min intro call",
                      ].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setAiPrompt(s)}
                          className="text-[10px] px-2 py-0.5 rounded-md border border-border bg-secondary/60 hover:bg-secondary text-foreground/80"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] text-muted-foreground">
                        Uses recipient name {recipientName ? <span className="font-medium text-foreground">({recipientName})</span> : "(if filled in above)"} as context.
                      </p>
                      <Button
                        size="sm"
                        className="h-7 text-[11px] gap-1.5"
                        onClick={handleAiDraft}
                        disabled={aiDrafting || !aiPrompt.trim()}
                      >
                        {aiDrafting ? (
                          <><Loader2 className="h-3 w-3 animate-spin" /> Drafting…</>
                        ) : (
                          <><Sparkles className="h-3 w-3" /> {subject || body ? "Refine" : "Generate"}</>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </div>


              </div>

              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Subject Line</label>

                <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Email subject…" className="text-xs h-9" />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Email Body</label>
                <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Email body…" className="text-xs min-h-[120px] resize-none" />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  size="sm"
                  className="gap-1.5 text-xs h-8 font-semibold"
                  disabled={!recipientEmail || !subject || !body || sending}
                  onClick={handleSendEmail}
                >
                  {sending ? (
                    <><span className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending…</>
                  ) : (
                    <><Send className="h-3 w-3" /> Send Email</>
                  )}
                </Button>
                <button
                  onClick={() => copyToClipboard(`Subject: ${subject}\n\n${body}`, "Full Email")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-xs font-medium text-secondary-foreground transition-colors"
                >
                  {copied === "Full Email" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied === "Full Email" ? "Copied" : "Copy All"}
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Email Blast Card */}
        <Card className="border-border/50 overflow-hidden">
          <div className="h-[2px]" style={{ background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)))" }} />
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <div>
                <CardTitle className="text-sm font-semibold">Send Email Blast</CardTitle>
                <p className="text-[10px] text-muted-foreground mt-0.5">Send investment notifications to prospects, clients, and contacts</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pb-5">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">Target Audience</label>
              <Select value={blastAudience} onValueChange={(v) => setBlastAudience(v as BlastAudience)}>
                <SelectTrigger className="text-xs h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">Prospects (Originate)</SelectLabel>
                    <SelectItem value="prospect_advisors" className="text-xs">
                      Prospect Advisors {audienceCounts ? `(${audienceCounts.prospect_advisors})` : ""}
                    </SelectItem>
                    <SelectItem value="prospect_firms" className="text-xs">
                      Prospect Firms {audienceCounts ? `(${audienceCounts.prospect_firms})` : ""}
                    </SelectItem>
                    <SelectItem value="family_offices" className="text-xs">
                      Family Offices {audienceCounts ? `(${audienceCounts.family_offices})` : ""}
                    </SelectItem>
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">Clients (Manage)</SelectLabel>
                    <SelectItem value="client_advisors" className="text-xs">
                      Client Advisors {audienceCounts ? `(${audienceCounts.client_advisors})` : ""}
                    </SelectItem>
                    <SelectItem value="client_firms" className="text-xs">
                      Client Firms {audienceCounts ? `(${audienceCounts.client_firms})` : ""}
                    </SelectItem>
                    <SelectItem value="direct_clients" className="text-xs">
                      Direct Clients {audienceCounts ? `(${audienceCounts.direct_clients})` : ""}
                    </SelectItem>
                    <SelectItem value="investors" className="text-xs">
                      All Investors {audienceCounts ? `(${audienceCounts.investors})` : ""}
                    </SelectItem>
                  </SelectGroup>
                  <SelectItem value="all" className="text-xs font-medium">All Recipients</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                <Users className="h-2.5 w-2.5" />
                {loadingRecipients ? "Loading recipients…" : `${blastRecipients.length} recipient${blastRecipients.length !== 1 ? "s" : ""} in this audience`}
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">
                Notification Title <span className="text-destructive">*</span>
              </label>
              <Input
                value={blastTitle}
                onChange={(e) => setBlastTitle(e.target.value)}
                placeholder="e.g., Q4 Distribution Notice"
                className="text-xs h-9"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 block">Message (optional)</label>
              <Textarea
                value={blastMessage}
                onChange={(e) => setBlastMessage(e.target.value)}
                placeholder="Additional details about the investment update..."
                className="text-xs min-h-[120px] resize-none"
              />
            </div>

            {blastProgress && (
              <div className="space-y-1">
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300 rounded-full"
                    style={{ width: `${(blastProgress.sent / blastProgress.total) * 100}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Sent {blastProgress.sent} of {blastProgress.total}…
                </p>
              </div>
            )}

            <Button
              size="sm"
              className="gap-1.5 text-xs h-9 font-semibold"
              disabled={!blastTitle || blastRecipients.length === 0 || blastSending}
              onClick={handleSendBlast}
            >
              {blastSending ? (
                <><span className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending…</>
              ) : (
                <><Send className="h-3 w-3" /> Send Notification</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Send Log */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Recent Sends</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 text-center text-xs text-muted-foreground">Loading…</div>
            ) : history.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-foreground">No sends yet.</div>
            ) : (
              <div className="divide-y divide-border/50">
                {history.slice(0, 50).map((item) => (
                  <div key={item.id} className="px-4 py-2.5 flex items-center gap-3 hover:bg-secondary/30 transition-colors">
                    <div className="shrink-0">
                      {item.type === "fund_update" ? (
                        <Mail className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <Package className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{item.recipient}</p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {item.email || ("meta" in item ? `${(item as any).meta.product} → ${(item as any).meta.firm}` : "")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {item.opens > 0 && (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                          <Eye className="h-2.5 w-2.5" />{item.opens}
                        </span>
                      )}
                      {item.clicks > 0 && (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                          <MousePointer className="h-2.5 w-2.5" />{item.clicks}
                        </span>
                      )}
                      {statusBadge(item.status)}
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {format(new Date(item.sentAt), "MMM d, h:mm a")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
          </TabsContent>

          <TabsContent value="tracker" className="mt-4">
            <EmailTrackerPanel />
          </TabsContent>

        </Tabs>
      </div>
    </CRMLayout>
  );
};

export default Communications;
import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Upload, Sparkles, Loader2, Send, Copy, Check, Mail, ArrowLeft, Save,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";
import { ReportSection, BulletList, CalloutBox } from "@/components/collateral/ReportSection";

interface CollateralResult {
  suggestedTitle: string;
  summary: string;
  keyPoints: string[];
  emailTeaser: string;
  sections: { heading: string; body: string }[];
  stats?: { label: string; value: string }[];
}

export default function CollateralCreator() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<CollateralResult | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [mode, setMode] = useState<"kpc" | "other">("kpc");
  const [customInstructions, setCustomInstructions] = useState("");
  const [activeView, setActiveView] = useState<"report" | "email">("report");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveCollateral = async () => {
    if (!result || saving) return;
    try {
      setSaving(true);
      const collateralId = crypto.randomUUID();
      const nativeRoute = `/collateral/saved/${collateralId}`;
      const { error } = await supabase.from("collateral").insert({
        id: collateralId,
        title: result.suggestedTitle,
        description: result.summary.slice(0, 500),
        category: mode === "kpc" ? "Signl Generated" : "Custom Generated",
        status: "active",
        native_route: nativeRoute,
        generated_content: {
          suggestedTitle: result.suggestedTitle,
          summary: result.summary,
          keyPoints: result.keyPoints,
          emailTeaser: result.emailTeaser,
          sections: result.sections,
          stats: result.stats,
          mode,
        } as any,
      });
      if (error) { toast.error("Failed to save: " + error.message); return; }
      setSaved(true);
      toast.success("Collateral saved with shareable link!");
    } catch (err) {
      toast.error("Something went wrong saving.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (selected.size > 10 * 1024 * 1024) { toast.error("File too large. Maximum 10MB."); return; }
      setFile(selected);
      setResult(null);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) { setFile(dropped); setResult(null); }
  }, []);

  const handleGenerate = async () => {
    if (!file) return;
    try {
      setUploading(true);
      const filePath = `uploads/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from("collateral-uploads").upload(filePath, file);
      if (uploadError) { toast.error("Upload failed: " + uploadError.message); return; }
      setUploading(false);
      setProcessing(true);
      const { data, error } = await supabase.functions.invoke("generate-collateral", {
        body: { filePath, fileName: file.name, mode, customInstructions: customInstructions.trim() || undefined },
      });
      if (error) { toast.error("AI processing failed: " + error.message); return; }
      if (data?.error) { toast.error(data.error); return; }
      setResult(data.collateral);
      toast.success("Collateral generated successfully!");
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
      console.error(err);
    } finally { setUploading(false); setProcessing(false); }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label} copied`);
    setTimeout(() => setCopied(null), 2000);
  };

  /* ── Upload View ── */
  if (!result) {
    return (
      <CRMLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-xl font-semibold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
              Collateral Creator
            </h1>
            <p className="text-muted-foreground text-xs mt-0.5">
              Upload a document and let AI transform it into institutional-grade investment collateral
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-3">
            {([
              { key: "kpc" as const, title: "Signl IR", desc: "Strategy guardrails — private credit, real estate, income focus" },
              { key: "other" as const, title: "Other Investment", desc: "General-purpose — faithfully represents any fund or opportunity" },
            ]).map((m) => (
              <button
                key={m.key}
                onClick={() => setMode(m.key)}
                className={`relative rounded-lg border p-4 text-left transition-all ${
                  mode === m.key
                    ? "border-[#1B2C50] bg-[#1B2C50]/[0.03] ring-1 ring-[#1B2C50]/20"
                    : "border-border hover:border-[#1B2C50]/30"
                }`}
              >
                {mode === m.key && (
                  <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-lg" style={{ background: "linear-gradient(90deg, #1B2C50, #3378BD)" }} />
                )}
                <p className="text-xs font-semibold text-slate-900">{m.title}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{m.desc}</p>
              </button>
            ))}
          </div>

          {/* Upload Zone */}
          <Card className="shadow-none border overflow-hidden">
            <div className="h-[2px]" style={{ background: "linear-gradient(90deg, #0f1729, #1B2C50, #3378BD)" }} />
            <CardContent className="p-6">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-200 rounded-xl p-10 text-center hover:border-[#3378BD]/40 transition-colors cursor-pointer group"
                onClick={() => document.getElementById("file-input")?.click()}
              >
                <input id="file-input" type="file" className="hidden" accept=".txt,.md,.csv,.pdf,.doc,.docx" onChange={handleFileSelect} />
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform"
                  style={{ background: "linear-gradient(135deg, #1B2C50, #3378BD)" }}
                >
                  <Upload className="h-6 w-6 text-white" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  {file ? file.name : "Drop a document here or click to browse"}
                </p>
                <p className="text-[10px] text-slate-400 mt-1.5 tracking-wide uppercase">
                  TXT · MD · CSV · PDF · DOC · DOCX — Max 10 MB
                </p>
                {file && (
                  <Badge className="mt-3 text-[10px] bg-[#1B2C50]/10 text-[#1B2C50] border-0">
                    {(file.size / 1024).toFixed(0)} KB · {file.type || "document"}
                  </Badge>
                )}
              </div>

              {file && (
                <div className="mt-6 space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1.5 block tracking-wide uppercase">
                      Custom Instructions <span className="text-slate-400 font-normal normal-case">(optional)</span>
                    </label>
                    <Textarea
                      value={customInstructions}
                      onChange={(e) => setCustomInstructions(e.target.value)}
                      placeholder="e.g. Use a conservative tone, target family offices, emphasize tax advantages…"
                      className="text-xs min-h-[70px] resize-none border-slate-200"
                    />
                  </div>
                  <div className="flex justify-center">
                    <Button
                      onClick={handleGenerate}
                      disabled={uploading || processing}
                      className="gap-2 px-8 h-11 text-sm font-semibold text-white"
                      style={{ background: "linear-gradient(135deg, #1B2C50, #3378BD)" }}
                    >
                      {uploading ? (
                        <><Loader2 className="h-4 w-4 animate-spin" /> Uploading…</>
                      ) : processing ? (
                        <><Loader2 className="h-4 w-4 animate-spin" /> AI is generating collateral…</>
                      ) : (
                        <><Sparkles className="h-4 w-4" /> Generate Collateral</>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </CRMLayout>
    );
  }

  /* ── Results: Rendered using the same CollateralReportLayout as /collateral/overview ── */
  const currentDate = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <>
      {/* Floating action bar for Collateral Creator specific actions */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2 print:hidden">
        <button
          onClick={() => { setResult(null); setFile(null); setCustomInstructions(""); setSaved(false); }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/90 backdrop-blur shadow-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> New Upload
        </button>
        <button
          onClick={() => setActiveView(activeView === "report" ? "email" : "report")}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/90 backdrop-blur shadow-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <Mail className="h-3.5 w-3.5" /> {activeView === "report" ? "Email View" : "Report View"}
        </button>
        <button
          onClick={handleSaveCollateral}
          disabled={saving || saved}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg backdrop-blur shadow-lg border text-xs font-medium transition-colors ${
            saved
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-white/90 border-slate-200 text-slate-600 hover:text-slate-900"
          }`}
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? "Saving…" : saved ? "Saved" : "Save"}
        </button>
        <button
          onClick={() => navigate("/communications", {
            state: { prefill: { subject: result.suggestedTitle, body: result.emailTeaser } }
          })}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg shadow-lg text-xs font-semibold text-white transition-colors"
          style={{ background: "linear-gradient(135deg, #1B2C50, #3378BD)" }}
        >
          <Send className="h-3.5 w-3.5" /> Send to Contacts
        </button>
      </div>

      {activeView === "report" ? (
        <CollateralReportLayout
          title={result.suggestedTitle}
          subtitle={result.summary.slice(0, 200) + "…"}
          date={currentDate}
          stats={result.stats && result.stats.length > 0 ? result.stats : undefined}
          hideBranding={mode === "other"}
        >
          {/* Executive Summary */}
          <ReportSection title="Executive Summary">
            <CalloutBox>
              {result.summary}
            </CalloutBox>
          </ReportSection>

          {/* Key Takeaways */}
          <ReportSection title="Key Takeaways">
            <BulletList items={result.keyPoints} />
          </ReportSection>

          {/* AI-generated sections */}
          {result.sections.map((section, i) => (
            <ReportSection key={i} title={section.heading}>
              <p className="text-sm whitespace-pre-wrap">{section.body}</p>
            </ReportSection>
          ))}
        </CollateralReportLayout>
      ) : (
        /* ── Email Preview View ── */
        <div className="min-h-screen bg-white">
          {/* Top bar */}
          <div className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-3">
            <div className="max-w-3xl mx-auto flex items-center justify-between">
              <span className="text-xs font-medium tracking-widest uppercase text-slate-400">
                Email Distribution Preview
              </span>
              <button
                onClick={() => copyToClipboard(result.emailTeaser, "Email Teaser")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-600 transition-colors"
              >
                {copied === "Email Teaser" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied === "Email Teaser" ? "Copied" : "Copy Email"}
              </button>
            </div>
          </div>

          {/* Email simulation */}
          <div className="max-w-3xl mx-auto px-6 py-10">
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              {/* Email header */}
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-slate-600 w-12">From:</span>
                  <span className="text-slate-700">Your Name &lt;you@kpcprivatefunds.io&gt;</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-slate-600 w-12">To:</span>
                  <span className="text-slate-500 italic">Recipients from Communications Hub</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-slate-600 w-12">Subject:</span>
                  <span className="text-slate-800 font-medium">{result.suggestedTitle}</span>
                </div>
              </div>

              {/* Email body */}
              <div className="px-6 py-8 bg-white">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {result.emailTeaser}
                </p>

                {/* CTA button preview */}
                <div className="mt-8">
                  <div
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white text-sm font-semibold tracking-wide cursor-default"
                    style={{ background: "linear-gradient(135deg, #1B2C50, #3378BD)" }}
                  >
                    View Full Report →
                  </div>
                  <p className="text-[10px] text-slate-400 mt-3 italic">
                    Recipients will see a branded CTA linking to the full collateral report
                  </p>
                </div>
              </div>

              {/* Email footer preview */}
              <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-4">
                <p className="text-[10px] text-slate-400 italic text-center">
                  Smart Investments, Made Simple. · Confidential — For Authorized Recipients Only
                </p>
              </div>
            </div>

            {/* Full body copy section */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900 border-l-[3px] border-[#1B2C50] pl-3 uppercase tracking-wide">
                  Full Email Body Copy
                </h2>
                <button
                  onClick={() => copyToClipboard(result.summary, "Email Body")}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-medium text-slate-500 transition-colors"
                >
                  {copied === "Email Body" ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
                  {copied === "Email Body" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="border-l-4 border-[#3378BD] bg-blue-50/50 rounded-r-lg px-5 py-4">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{result.summary}</p>
              </div>
            </div>

            {/* Send CTA */}
            <div className="mt-8 rounded-xl overflow-hidden shadow-sm">
              <div
                className="px-6 py-6 flex items-center justify-between"
                style={{ background: "linear-gradient(135deg, #0f1729 0%, #1B2C50 100%)" }}
              >
                <div>
                  <h3 className="text-sm font-bold text-white">Ready to distribute?</h3>
                  <p className="text-xs text-blue-200/60 mt-0.5">
                    Send this collateral to advisors, LPs, or prospects via the Communications Hub
                  </p>
                </div>
                <Button
                  size="sm"
                  className="gap-1.5 text-xs h-9 bg-white text-[#1B2C50] hover:bg-white/90 font-semibold"
                  onClick={() => navigate("/communications", {
                    state: { prefill: { subject: result.suggestedTitle, body: result.emailTeaser } }
                  })}
                >
                  <Send className="h-3.5 w-3.5" /> Send to Contacts
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ComplianceFooter } from "@/components/ComplianceFooter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, FileText, PieChart, BookOpen, Check, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type SourceType = "fund_report" | "collateral" | "model_portfolio";

interface AIDraftModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stepNumber: number;
  totalSteps: number;
  onApprove: (subject: string, body: string) => void;
  /** Optional context for SEC Rule 204-2 historical logging */
  profileId?: string | null;
  firmId?: string | null;
}

function useFundReports() {
  return useQuery({
    queryKey: ["fund-reports-for-draft"],
    queryFn: async () => {
      const { data } = await supabase
        .from("fund_reports")
        .select("id, display_name, slug")
        .eq("status", "active")
        .order("display_name");
      return data || [];
    },
  });
}

function useCollateral() {
  return useQuery({
    queryKey: ["collateral-for-draft"],
    queryFn: async () => {
      const { data } = await supabase
        .from("collateral")
        .select("id, title, category")
        .eq("status", "active")
        .order("title");
      return data || [];
    },
  });
}

function useModelPortfolios() {
  return useQuery({
    queryKey: ["model-portfolios-for-draft"],
    queryFn: async () => {
      const { data } = await supabase
        .from("model_portfolios")
        .select("id, name, risk_level")
        .eq("status", "active")
        .order("name");
      return data || [];
    },
  });
}

export function AIDraftModal({ open, onOpenChange, stepNumber, totalSteps, onApprove, profileId, firmId }: AIDraftModalProps) {
  const { toast } = useToast();
  const { data: funds = [] } = useFundReports();
  const { data: collateral = [] } = useCollateral();
  const { data: portfolios = [] } = useModelPortfolios();

  const [sourceType, setSourceType] = useState<SourceType>("collateral");
  const [sourceId, setSourceId] = useState("");
  const [generating, setGenerating] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [drafted, setDrafted] = useState(false);

  useEffect(() => {
    if (open) {
      setSourceId("");
      setSubject("");
      setBody("");
      setDrafted(false);
    }
  }, [open]);

  // Reset sourceId when type changes
  useEffect(() => {
    setSourceId("");
  }, [sourceType]);

  const sourceItems = sourceType === "fund_report"
    ? funds.map((f) => ({ id: f.id, label: f.display_name }))
    : sourceType === "collateral"
    ? collateral.map((c) => ({ id: c.id, label: c.title }))
    : portfolios.map((p) => ({ id: p.id, label: p.name }));

  const handleGenerate = async () => {
    if (!sourceId) return;
    setGenerating(true);
    setDrafted(false);
    try {
      const { data, error } = await supabase.functions.invoke("draft-sequence-email", {
        body: {
          source_type: sourceType,
          source_id: sourceId,
          step_number: stepNumber,
          total_steps: totalSteps,
        },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      setSubject(data.subject || "");
      setBody(data.body || "");
      setDrafted(true);
      // Log to historical_context for SEC Rule 204-2 (5-year retention)
      try {
        await supabase.from("historical_context").insert({
          profile_id: profileId || null,
          firm_id: firmId || null,
          entry_type: "ai_draft",
          source: "AIDraftModal",
          subject: data.subject || "",
          body: data.body || "",
          metadata: {
            source_type: sourceType,
            source_id: sourceId,
            step_number: stepNumber,
            total_steps: totalSteps,
          },
        } as any);
      } catch (logErr) {
        console.warn("historical_context log failed (non-blocking):", logErr);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Draft generation failed";
      toast({ title: "AI Draft failed", description: msg, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const handleApprove = () => {
    onApprove(subject, body);
    onOpenChange(false);
    toast({ title: "Draft approved", description: "Email content saved to step" });
  };

  const sourceIcon = sourceType === "fund_report"
    ? <FileText className="h-3.5 w-3.5" />
    : sourceType === "model_portfolio"
    ? <PieChart className="h-3.5 w-3.5" />
    : <BookOpen className="h-3.5 w-3.5" />;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            AI Email Draft — Step {stepNumber}
          </DialogTitle>
          <p className="text-[10px] text-muted-foreground mt-1">
            Select a document to generate a compliance-aware email for this sequence step
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 py-2">
          {/* Source picker */}
          <div className="grid grid-cols-3 gap-2">
            {([
              { type: "collateral" as SourceType, label: "Collateral", icon: <BookOpen className="h-3.5 w-3.5" /> },
              { type: "fund_report" as SourceType, label: "Fund Report", icon: <FileText className="h-3.5 w-3.5" /> },
              { type: "model_portfolio" as SourceType, label: "Model Portfolio", icon: <PieChart className="h-3.5 w-3.5" /> },
            ]).map(({ type, label, icon }) => (
              <Button
                key={type}
                variant={sourceType === type ? "default" : "outline"}
                size="sm"
                className="h-8 text-[10px] gap-1.5"
                onClick={() => setSourceType(type)}
              >
                {icon} {label}
              </Button>
            ))}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
              Select {sourceType.replace("_", " ")}
            </label>
            <Select value={sourceId} onValueChange={setSourceId}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder={`Choose a ${sourceType.replace("_", " ")}…`} />
              </SelectTrigger>
              <SelectContent>
                {sourceItems.map((item) => (
                  <SelectItem key={item.id} value={item.id} className="text-xs">
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            size="sm"
            className="w-full h-8 text-xs gap-1.5"
            disabled={!sourceId || generating}
            onClick={handleGenerate}
          >
            {generating ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : drafted ? (
              <RotateCcw className="h-3 w-3" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            {generating ? "Generating…" : drafted ? "Regenerate" : "Generate AI Draft"}
          </Button>

          {/* Draft preview / edit */}
          {drafted && (
            <div className="space-y-3 border rounded-md p-3 bg-secondary/20">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[9px] gap-1 bg-primary/5 text-primary border-primary/20">
                  {sourceIcon} AI Draft
                </Badge>
                <span className="text-[10px] text-muted-foreground">Review and edit before approving</span>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-medium text-muted-foreground">Subject</label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="h-7 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-medium text-muted-foreground">Body</label>
                <Textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="text-xs min-h-[200px] leading-relaxed"
                />
                <ComplianceFooter />
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-1">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {drafted && (
            <Button size="sm" className="h-8 text-xs gap-1" onClick={handleApprove} disabled={!subject.trim()}>
              <Check className="h-3 w-3" /> Approve & Save
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

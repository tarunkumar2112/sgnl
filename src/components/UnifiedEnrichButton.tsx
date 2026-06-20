import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Square } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

interface UnifiedEnrichButtonProps {
  contactType?: string;
  buttonId?: string;
  hidden?: boolean;
}

export function UnifiedEnrichButton({ contactType, buttonId, hidden }: UnifiedEnrichButtonProps) {
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<"enrich" | "deep" | "">("");
  const [progress, setProgress] = useState("");
  const cancelRef = useRef(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const invalidateAll = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] }),
      queryClient.invalidateQueries({ queryKey: ["fund-contacts"] }),
      queryClient.invalidateQueries({ queryKey: ["service-providers"] }),
      queryClient.invalidateQueries({ queryKey: ["advisors"] }),
    ]);

  const handleUnifiedEnrich = async () => {
    setLoading(true);
    cancelRef.current = false;

    try {
      // ── Phase 1: Apollo enrich & classify ──
      setPhase("enrich");
      let totalBasicEnriched = 0;
      let remaining = Infinity;
      let lastBreakdown: Record<string, number> | null = null;

      while (remaining > 0 && !cancelRef.current) {
        setProgress(`Phase 1: Enriching… (${totalBasicEnriched} done, ${remaining === Infinity ? "?" : remaining} left)`);

        const { data, error } = await supabase.functions.invoke("classify-contacts", {
          body: { enrich_first: true },
        });
        if (error) throw error;

        const { enriched = 0, remaining_unenriched = 0, breakdown } = data || {};
        totalBasicEnriched += enriched;
        remaining = remaining_unenriched;
        lastBreakdown = breakdown;

        await invalidateAll();
        if (enriched === 0) break;
      }

      if (cancelRef.current) {
        toast({ title: "Enrichment paused after Phase 1", description: `Basic-enriched ${totalBasicEnriched} contacts.` });
        return;
      }

      // ── Phase 2: Deep enrich ──
      setPhase("deep");
      let totalDeepEnriched = 0;
      let totalFailed = 0;
      let deepRemaining = Infinity;

      while (deepRemaining > 0 && !cancelRef.current) {
        setProgress(`Phase 2: Deep enriching… (${totalDeepEnriched} done${deepRemaining !== Infinity ? `, ~${deepRemaining} left` : ""})`);

        const { data, error } = await supabase.functions.invoke("bulk-deep-enrich", {
          body: { batchSize: 3, contactType },
        });
        if (error) throw error;

        const { enriched = 0, failed = 0, remaining: rem = 0 } = data || {};
        totalDeepEnriched += enriched;
        totalFailed += failed;
        deepRemaining = rem;

        await invalidateAll();
        if (enriched === 0 && failed === 0) break;
      }

      const breakdownStr = lastBreakdown
        ? `\nWealth: ${lastBreakdown.wealth_advisor || 0}, Prospects: ${lastBreakdown.prospect_advisor || 0}, Family Office: ${lastBreakdown.family_office || 0}, Friends: ${lastBreakdown.friend_of_firm || 0}, Service: ${lastBreakdown.service_provider || 0}`
        : "";

      toast({
        title: cancelRef.current ? "Enrichment paused" : "All enrichment complete!",
        description: `Basic: ${totalBasicEnriched} | Deep: ${totalDeepEnriched} (${totalFailed} failed)${breakdownStr}`,
      });
    } catch (err: unknown) {
      toast({
        title: "Enrichment failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setPhase("");
      setProgress("");
    }
  };

  const handleCancel = () => {
    cancelRef.current = true;
  };

  return (
    <div className={`flex items-center gap-1${hidden && !loading ? " sr-only" : ""}`}>
      <Button
        id={buttonId}
        onClick={handleUnifiedEnrich}
        disabled={loading}
        variant="outline"
        size="sm"
        className="gap-1.5"
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Sparkles className="h-3.5 w-3.5" />
        )}
        {loading ? progress || "Enriching…" : "Enrich All"}
      </Button>
      {loading && (
        <Button
          onClick={handleCancel}
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          title="Stop enrichment"
        >
          <Square className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
}

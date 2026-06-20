import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CollateralReportLayout } from "@/components/collateral/CollateralReportLayout";
import { ReportSection, BulletList, CalloutBox } from "@/components/collateral/ReportSection";
import { Loader2 } from "lucide-react";

interface CollateralContent {
  suggestedTitle: string;
  summary: string;
  keyPoints: string[];
  emailTeaser: string;
  sections: { heading: string; body: string }[];
  stats?: { label: string; value: string }[];
  mode?: "kpc" | "other";
}

export default function SavedCollateral() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["saved-collateral", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collateral")
        .select("*")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !data?.generated_content) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Collateral not found or has no generated content.</p>
      </div>
    );
  }

  const content = data.generated_content as unknown as CollateralContent;
  const currentDate = new Date(data.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const isOther = content.mode === "other" || data.category === "Custom Generated";

  return (
    <CollateralReportLayout
      title={content.suggestedTitle}
      subtitle={content.summary.slice(0, 200) + "…"}
      date={currentDate}
      stats={content.stats && content.stats.length > 0 ? content.stats : undefined}
      hideBranding={isOther}
    >
      <ReportSection title="Executive Summary">
        <CalloutBox>{content.summary}</CalloutBox>
      </ReportSection>

      <ReportSection title="Key Takeaways">
        <BulletList items={content.keyPoints} />
      </ReportSection>

      {content.sections.map((section, i) => (
        <ReportSection key={i} title={section.heading}>
          <p className="text-sm whitespace-pre-wrap">{section.body}</p>
        </ReportSection>
      ))}
    </CollateralReportLayout>
  );
}

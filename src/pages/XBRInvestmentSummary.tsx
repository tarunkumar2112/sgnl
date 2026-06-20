import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const XBRInvestmentSummary = () => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "XBR Investment Summary | Signl";
    const meta = document.querySelector('meta[name="description"]');
    if (meta)
      meta.setAttribute(
        "content",
        "3-page investment summary for the XBR secured loan opportunity, including 10-year projections and key assumptions."
      );

    (async () => {
      const { data, error } = await supabase.storage
        .from("collateral")
        .createSignedUrl("XBR_Investment_Summary.pdf", 60 * 60);
      if (error) {
        setError(error.message);
        return;
      }
      setPdfUrl(data.signedUrl);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/collateral">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Collateral
              </Link>
            </Button>
            <h1 className="text-lg font-semibold tracking-tight">
              XBR Investment Summary
            </h1>
          </div>
          {pdfUrl && (
            <Button asChild size="sm">
              <a href={pdfUrl} download target="_blank" rel="noopener noreferrer">
                <Download className="mr-2 h-4 w-4" />
                Download PDF
              </a>
            </Button>
          )}
        </div>
      </div>

      <div className="container mx-auto px-6 py-6">
        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
          {error ? (
            <div className="flex h-[60vh] items-center justify-center p-6 text-center text-sm text-destructive">
              Failed to load PDF: {error}
            </div>
          ) : pdfUrl ? (
            <iframe
              src={`${pdfUrl}#view=FitH`}
              title="XBR Investment Summary"
              className="h-[calc(100vh-180px)] w-full"
            />
          ) : (
            <div className="flex h-[60vh] items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default XBRInvestmentSummary;

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Building2, User, ExternalLink, Loader2, Sparkles, Globe, Users, Link2, Plus, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

type SearchResult = {
  type: "firm" | "individual";
  name: string;
  crd: string;
  city: string;
  state: string;
  status?: string;
  aum?: string | null;
  num_accounts?: number | null;
  website?: string | null;
  firm_name?: string;
  firm_crd?: string;
  sec_filing_url?: string | null;
  key_people?: string[];
  description?: string;
};

type SearchResponse = {
  query: string;
  total: number;
  results: SearchResult[];
  ai_summary: string | null;
  citations?: string[];
};

export function RIASearchPanel() {
  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState<"firm" | "individual" | "both">("both");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const [addingToCRM, setAddingToCRM] = useState<string | null>(null);
  const [addedToCRM, setAddedToCRM] = useState<Set<string>>(new Set());
  const queryClient = useQueryClient();

  const formatAum = (aum: string): { num: number; display: string } => {
    const cleaned = aum.replace(/[^0-9.BMKbmk]/g, "");
    const num = parseFloat(cleaned) * (aum.toLowerCase().includes("b") ? 1_000_000_000 : aum.toLowerCase().includes("m") ? 1_000_000 : 1);
    return { num: isNaN(num) ? 0 : num, display: aum };
  };

  const handleAddToCRM = async (r: SearchResult) => {
    const key = r.crd || r.name;
    setAddingToCRM(key);
    try {
      const aumParsed = r.aum ? formatAum(r.aum) : { num: 0, display: "$0" };
      const { error } = await supabase.from("firms").insert({
        name: r.name,
        crd: r.crd || "",
        city: r.city || "",
        state: r.state || "",
        status: "Prospect",
        aum: aumParsed.num,
        aum_display: r.aum || "$0",
        website: r.website || null,
        description: r.description || null,
      });
      if (error) {
        if (error.code === "23505") {
          toast.error("This firm already exists in the CRM");
        } else {
          throw error;
        }
      } else {
        setAddedToCRM((prev) => new Set(prev).add(key));
        queryClient.invalidateQueries({ queryKey: ["firms"] });
        toast.success(`${r.name} added to CRM`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to add firm");
    } finally {
      setAddingToCRM(null);
    }
  };

  const handleSearch = async () => {
    if (!query.trim() || query.trim().length < 2) {
      toast.error("Enter at least 2 characters");
      return;
    }

    setLoading(true);
    setResponse(null);

    try {
      const { data, error } = await supabase.functions.invoke("search-ria", {
        body: { query: query.trim(), type: searchType },
      });

      if (error) throw error;

      if (data?.error) {
        toast.error(data.error);
        return;
      }

      setResponse(data as SearchResponse);

      if (data.total === 0) {
        toast.info("No results found");
      }
    } catch (err: any) {
      console.error("RIA search error:", err);
      toast.error("Search failed — please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-none border">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Search className="h-3.5 w-3.5 text-primary" />
          RIA Lookup
          <Badge variant="outline" className="text-[9px] font-normal ml-1">Perplexity + AI</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        {/* Search Input */}
        <div className="flex gap-2">
          <Input
            placeholder="Search by firm name, advisor name, CRD #, or location…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && handleSearch()}
            className="h-8 text-xs"
          />
          <Button size="sm" className="h-8 px-3" onClick={handleSearch} disabled={loading}>
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
          </Button>
        </div>

        {/* Type Toggle */}
        <div className="flex gap-1">
          {([["both", "All"], ["firm", "Firms"], ["individual", "Advisors"]] as const).map(([val, label]) => (
            <Button
              key={val}
              variant={searchType === val ? "default" : "outline"}
              size="sm"
              className="h-6 text-[10px] px-2"
              onClick={() => setSearchType(val)}
            >
              {label}
            </Button>
          ))}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-xs">Searching SEC filings & web sources…</span>
          </div>
        )}

        {/* AI Summary */}
        {response?.ai_summary && (
          <div className="bg-primary/5 border border-primary/20 rounded-md p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="h-3 w-3 text-primary" />
              <span className="text-[10px] font-medium text-primary uppercase tracking-wider">AI Summary</span>
            </div>
            <p className="text-xs text-foreground leading-relaxed">{response.ai_summary}</p>
          </div>
        )}

        {/* Results */}
        {response && !loading && response.results.length > 0 && (
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            <p className="text-[10px] text-muted-foreground">
              {response.total} result{response.total !== 1 ? "s" : ""} for "{response.query}"
            </p>
            {response.results.map((r, i) => (
              <div
                key={`${r.crd || r.name}-${i}`}
                className="p-3 rounded-md border hover:bg-secondary/30 transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">
                    {r.type === "firm" ? (
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <User className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* Name + CRD */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-medium">{r.name}</span>
                      {r.crd && (
                        <Badge variant="outline" className="text-[9px] shrink-0">
                          CRD #{r.crd}
                        </Badge>
                      )}
                      {r.status && (
                        <Badge
                          variant="outline"
                          className={`text-[9px] ${
                            r.status.includes("SEC")
                              ? "bg-green-500/10 text-green-600 border-green-500/30"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {r.status}
                        </Badge>
                      )}
                    </div>

                    {/* Description */}
                    {r.description && (
                      <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">{r.description}</p>
                    )}

                    {/* Location + Firm (for individuals) */}
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground flex-wrap">
                      {r.type === "individual" && r.firm_name && (
                        <span className="font-medium text-foreground">{r.firm_name}</span>
                      )}
                      {r.city && r.state && <span>{r.city}, {r.state}</span>}
                    </div>

                    {/* Metrics row */}
                    {r.type === "firm" && (
                      <div className="flex items-center gap-3 mt-1.5 text-[10px] flex-wrap">
                        {r.aum && (
                          <span className="font-medium text-foreground">
                            AUM: {r.aum}
                          </span>
                        )}
                        {r.num_accounts != null && r.num_accounts > 0 && (
                          <span className="text-muted-foreground">
                            {r.num_accounts.toLocaleString()} accounts
                          </span>
                        )}
                        {r.website && (
                          <a
                            href={r.website.startsWith("http") ? r.website : `https://${r.website}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline flex items-center gap-0.5"
                          >
                            <Globe className="h-2.5 w-2.5" />
                            Website
                          </a>
                        )}
                      </div>
                    )}

                    {/* Key people */}
                    {r.key_people && r.key_people.length > 0 && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-muted-foreground">
                        <Users className="h-2.5 w-2.5 shrink-0" />
                        <span>{r.key_people.join(" · ")}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {r.type === "firm" && r.crd && (
                      <Button
                        size="sm"
                        variant={addedToCRM.has(r.crd || r.name) ? "outline" : "default"}
                        className="h-6 text-[10px] px-2 gap-1"
                        disabled={addingToCRM === (r.crd || r.name) || addedToCRM.has(r.crd || r.name)}
                        onClick={() => handleAddToCRM(r)}
                      >
                        {addedToCRM.has(r.crd || r.name) ? (
                          <><Check className="h-3 w-3" /> Added</>
                        ) : addingToCRM === (r.crd || r.name) ? (
                          <><Loader2 className="h-3 w-3 animate-spin" /> Adding…</>
                        ) : (
                          <><Plus className="h-3 w-3" /> Add to CRM</>
                        )}
                      </Button>
                    )}
                    {r.sec_filing_url && (
                      <a
                        href={r.sec_filing_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        title="View on SEC IAPD"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground hover:text-primary" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Citations */}
        {response?.citations && response.citations.length > 0 && !loading && (
          <div className="border-t pt-2">
            <div className="flex items-center gap-1.5 mb-1">
              <Link2 className="h-2.5 w-2.5 text-muted-foreground" />
              <span className="text-[9px] text-muted-foreground uppercase tracking-wider">Sources</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {response.citations.map((url, i) => {
                let domain = "";
                try { domain = new URL(url).hostname.replace("www.", ""); } catch { domain = url; }
                return (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[9px] text-primary hover:underline bg-primary/5 px-1.5 py-0.5 rounded"
                  >
                    {domain}
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state */}
        {response && !loading && response.results.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">
            No results found. Try a different name, CRD number, or location.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

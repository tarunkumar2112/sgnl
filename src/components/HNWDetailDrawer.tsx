import { useEffect, useState } from "react";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sparkles, TrendingUp, Target, Eye, Compass, RefreshCw, ExternalLink, Linkedin, MapPin, Mail,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type HNWPerson = {
  id: string;
  full_name: string;
  email?: string | null;
  job_title?: string | null;
  city?: string | null;
  state?: string | null;
  linkedin_url?: string | null;
  firm_name?: string | null;
  net_worth?: number | null;
};

type Intel = {
  vibe_check: string;
  wealth_posture: string;
  stance: string;
  kpc_hook: string;
  recent_signals: string;
  citations: string[];
  analyzed_at: string;
};

interface Props {
  person: HNWPerson | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function tierLabel(nw?: number | null): { label: string; cls: string } | null {
  if (!nw) return null;
  if (nw > 2_700_000) return { label: "SGNL: QC", cls: "bg-[hsl(45_75%_52%_/_0.1)] text-[hsl(45_75%_35%)] border-[hsl(45_75%_52%_/_0.4)]" };
  if (nw >= 1_000_000) return { label: "SGNL: HNW", cls: "bg-[hsl(0_0%_75%_/_0.15)] text-[hsl(0_0%_30%)] border-[hsl(0_0%_60%_/_0.5)]" };
  return null;
}

function Section({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        <span className="text-primary">{icon}</span> {label}
      </div>
      <div className="text-xs leading-relaxed text-foreground/90">{children}</div>
    </div>
  );
}

export function HNWDetailDrawer({ person, open, onOpenChange }: Props) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [intel, setIntel] = useState<Intel | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchIntel = async (force = false) => {
    if (!person) return;
    setLoading(true);
    setError(null);
    if (force) setIntel(null);
    try {
      const { data, error: fnErr } = await supabase.functions.invoke("analyze-hnw", {
        body: {
          full_name: person.full_name,
          firm_name: person.firm_name,
          job_title: person.job_title,
          city: person.city,
          state: person.state,
          linkedin_url: person.linkedin_url,
        },
      });
      if (fnErr) throw new Error(fnErr.message);
      if (data?.error) throw new Error(data.error);
      setIntel(data as Intel);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to generate intel";
      setError(msg);
      toast({ title: "Intel failed", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && person && !intel && !loading) {
      fetchIntel();
    }
    if (!open) {
      setIntel(null);
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, person?.id]);

  const tier = tierLabel(person?.net_worth);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg flex flex-col p-0 gap-0">
        {/* Header */}
        <SheetHeader className="p-5 border-b space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <SheetTitle className="text-base font-semibold leading-tight">
                {person?.full_name}
              </SheetTitle>
              <SheetDescription className="text-[10px] mt-0.5">
                {person?.job_title || "HNW Individual"}
                {person?.firm_name ? ` · ${person.firm_name}` : ""}
              </SheetDescription>
            </div>
            {tier && (
              <Badge className={`text-[9px] font-semibold border h-5 ${tier.cls}`}>{tier.label}</Badge>
            )}
          </div>

          <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
            {(person?.city || person?.state) && (
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{[person?.city, person?.state].filter(Boolean).join(", ")}</span>
            )}
            {person?.email && (
              <span className="flex items-center gap-1 truncate"><Mail className="h-3 w-3" />{person.email}</span>
            )}
            {person?.linkedin_url && (
              <a href={person.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                <Linkedin className="h-3 w-3" />LinkedIn
              </a>
            )}
          </div>
        </SheetHeader>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {loading && (
            <div className="space-y-4">
              <div className="space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-16 w-full" /></div>
              <div className="space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-12 w-full" /></div>
              <div className="space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-12 w-full" /></div>
              <p className="text-[10px] text-center text-muted-foreground italic">Generating personal intel — this takes ~10 seconds…</p>
            </div>
          )}

          {error && !loading && (
            <div className="text-center py-8 space-y-3">
              <p className="text-xs text-destructive">{error}</p>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5" onClick={() => fetchIntel(true)}>
                <RefreshCw className="h-3 w-3" /> Retry
              </Button>
            </div>
          )}

          {intel && !loading && (
            <>
              {/* Recent Signals — LEAD */}
              <Section icon={<TrendingUp className="h-3.5 w-3.5" />} label="Recent Signals">
                {intel.recent_signals ? (
                  <div className="rounded-md border bg-secondary/30 p-3 space-y-1.5">
                    <div className="whitespace-pre-wrap text-[11px] leading-relaxed">{intel.recent_signals}</div>
                    {intel.citations?.length > 0 && (
                      <div className="pt-2 border-t mt-2 space-y-1">
                        <div className="text-[9px] uppercase tracking-wider text-muted-foreground">Sources</div>
                        <div className="flex flex-wrap gap-1.5">
                          {intel.citations.slice(0, 6).map((url, i) => (
                            <a
                              key={i}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[9px] text-primary hover:underline flex items-center gap-0.5 max-w-[200px] truncate"
                            >
                              [{i + 1}] {new URL(url).hostname.replace("www.", "")} <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground italic">No recent public signals found in the last 12 months.</p>
                )}
              </Section>

              {/* Vibe Check */}
              <Section icon={<Sparkles className="h-3.5 w-3.5" />} label="Vibe Check">
                <p>{intel.vibe_check || "—"}</p>
              </Section>

              {/* Wealth Posture */}
              <Section icon={<Compass className="h-3.5 w-3.5" />} label="Wealth Posture">
                <p>{intel.wealth_posture || "—"}</p>
              </Section>

              {/* Stance */}
              <Section icon={<Eye className="h-3.5 w-3.5" />} label="Stance">
                <p>{intel.stance || "—"}</p>
              </Section>

              {/* KPC Hook */}
              <Section icon={<Target className="h-3.5 w-3.5" />} label="SGNL Hook">
                <div className="rounded-md border-l-2 border-primary bg-primary/5 px-3 py-2">
                  <p className="italic">{intel.kpc_hook || "—"}</p>
                </div>
              </Section>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[9px] text-muted-foreground">
                  Generated {new Date(intel.analyzed_at).toLocaleString()}
                </span>
                <Button size="sm" variant="ghost" className="h-6 text-[10px] gap-1" onClick={() => fetchIntel(true)}>
                  <RefreshCw className="h-2.5 w-2.5" /> Refresh
                </Button>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

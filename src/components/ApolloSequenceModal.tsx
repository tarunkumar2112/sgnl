import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Zap, CheckCircle, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type Sequence = {
  id: string;
  name: string;
  active: boolean;
  num_steps: number;
  num_contacts: number;
};

interface ApolloSequenceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  advisorName: string;
  advisorEmail: string;
  advisorProfileId?: string;
}

export function ApolloSequenceModal({ open, onOpenChange, advisorName, advisorEmail, advisorProfileId }: ApolloSequenceModalProps) {
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [loading, setLoading] = useState(false);
  const [enrolling, setEnrolling] = useState<string | null>(null);
  const [enrolled, setEnrolled] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      fetchSequences();
      setEnrolled(new Set());
    }
  }, [open]);

  const fetchSequences = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("apollo-sequences", {
        body: { action: "list_sequences" },
      });
      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);
      setSequences(data.sequences || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load sequences";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (sequenceId: string, sequenceName: string) => {
    setEnrolling(sequenceId);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("apollo-sequences", {
        body: {
          action: "enroll",
          sequence_id: sequenceId,
          contact_email: advisorEmail,
          contact_name: advisorName,
        },
      });
      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);
      // Persist enrollment to database
      if (advisorProfileId) {
        await supabase.from("apollo_enrollments").upsert({
          profile_id: advisorProfileId,
          sequence_id: sequenceId,
          sequence_name: sequenceName,
        } as any, { onConflict: "profile_id,sequence_id" });

        // Auto-create Prospecting deal on sequence enrollment
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, firms:firm_id(name)")
          .eq("id", advisorProfileId)
          .maybeSingle();
        const firmName = (profile?.firms as any)?.name || "Unknown Firm";
        try {
          await supabase.rpc("auto_create_prospecting_deal", {
            _advisor_name: advisorName,
            _firm_name: firmName,
            _fund: sequenceName,
            _advisor_email: advisorEmail,
          } as any);
        } catch (e) { console.error("Auto-create deal failed:", e); }
      }
      setEnrolled(prev => new Set(prev).add(sequenceId));
      toast({
        title: "Enrolled in sequence",
        description: `${advisorName} added to "${sequenceName}"`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Enrollment failed";
      toast({ title: "Enrollment failed", description: msg, variant: "destructive" });
    } finally {
      setEnrolling(null);
    }
  };

  const activeSequences = sequences.filter(s => s.active);
  const inactiveSequences = sequences.filter(s => !s.active);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" />
            Enroll in Apollo Sequence
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Add <span className="font-medium text-foreground">{advisorName}</span> ({advisorEmail}) to an outreach sequence
          </p>
        </DialogHeader>

        <div className="max-h-[350px] overflow-y-auto space-y-1 py-2">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              <span className="text-xs text-muted-foreground ml-2">Loading sequences…</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded bg-destructive/10 border border-destructive/20">
              <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
              <p className="text-xs text-destructive">{error}</p>
            </div>
          )}

          {!loading && !error && sequences.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-8">
              No sequences found in your Apollo account
            </p>
          )}

          {activeSequences.length > 0 && (
            <div className="space-y-1">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium px-1 mb-1">Active Sequences</p>
              {activeSequences.map(seq => (
                <div
                  key={seq.id}
                  className="flex items-center justify-between p-3 rounded border border-border hover:bg-secondary/30 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{seq.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {seq.num_steps} step{seq.num_steps !== 1 ? "s" : ""} · {seq.num_contacts} contact{seq.num_contacts !== 1 ? "s" : ""}
                    </p>
                  </div>
                  {enrolled.has(seq.id) ? (
                    <Badge variant="secondary" className="text-[10px] gap-1 text-success border-success/30 bg-success/10">
                      <CheckCircle className="h-3 w-3" /> Enrolled
                    </Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-[10px] gap-1 shrink-0"
                      disabled={enrolling === seq.id}
                      onClick={() => handleEnroll(seq.id, seq.name)}
                    >
                      {enrolling === seq.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Zap className="h-3 w-3" />
                      )}
                      Enroll
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}

          {inactiveSequences.length > 0 && (
            <div className="space-y-1 mt-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium px-1 mb-1">Inactive Sequences</p>
              {inactiveSequences.map(seq => (
                <div
                  key={seq.id}
                  className="flex items-center justify-between p-3 rounded border border-border/50 opacity-60"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{seq.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {seq.num_steps} step{seq.num_steps !== 1 ? "s" : ""} · Paused
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">Inactive</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

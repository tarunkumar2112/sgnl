import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, Send, Mail, Brain, FileText, Shield } from "lucide-react";
import { format } from "date-fns";

type HistoricalEntry = {
  id: string;
  profile_id: string | null;
  firm_id: string | null;
  entry_type: string;
  source: string;
  subject: string | null;
  body: string | null;
  recipient_email: string | null;
  recipient_name: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

interface Props {
  profileId?: string | null;
  firmId?: string | null;
}

const ENTRY_META: Record<string, { label: string; icon: JSX.Element; color: string }> = {
  ai_draft: {
    label: "AI Draft",
    icon: <Sparkles className="h-3 w-3" />,
    color: "bg-primary/10 text-primary border-primary/20",
  },
  sequence_send: {
    label: "Sequence Send",
    icon: <Send className="h-3 w-3" />,
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  },
  manual_email: {
    label: "Manual Email",
    icon: <Mail className="h-3 w-3" />,
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  },
  intel_snapshot: {
    label: "Intel Snapshot",
    icon: <Brain className="h-3 w-3" />,
    color: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  },
  note: {
    label: "Note",
    icon: <FileText className="h-3 w-3" />,
    color: "bg-muted text-muted-foreground border-border",
  },
};

export function HistoricalContextTab({ profileId, firmId }: Props) {
  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["historical_context", profileId || null, firmId || null],
    queryFn: async () => {
      let query = supabase.from("historical_context").select("*").order("created_at", { ascending: false }).limit(500);
      if (profileId && firmId) {
        query = query.or(`profile_id.eq.${profileId},firm_id.eq.${firmId}`);
      } else if (profileId) {
        query = query.eq("profile_id", profileId);
      } else if (firmId) {
        query = query.eq("firm_id", firmId);
      } else {
        return [];
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as HistoricalEntry[];
    },
    enabled: !!(profileId || firmId),
  });

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2 p-3 bg-muted/40 border rounded-md">
        <Shield className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          <span className="font-medium text-foreground">SEC Rule 204-2 Recordkeeping.</span> All AI-generated drafts,
          sequence sends, and outbound communications are immutably preserved here for the required 5-year retention
          window.
        </p>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      )}

      {!isLoading && entries.length === 0 && (
        <Card className="shadow-none border">
          <CardContent className="p-8 text-center text-xs text-muted-foreground">
            No historical context recorded yet. AI drafts, sequence sends, and outbound emails will appear here
            automatically.
          </CardContent>
        </Card>
      )}

      <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
        {entries.map((e) => {
          const meta = ENTRY_META[e.entry_type] || ENTRY_META.note;
          return (
            <Card key={e.id} className="shadow-none border">
              <CardContent className="p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className={`text-[9px] gap-1 ${meta.color}`}>
                      {meta.icon} {meta.label}
                    </Badge>
                    {e.source && e.source !== "system" && (
                      <span className="text-[9px] text-muted-foreground font-mono">{e.source}</span>
                    )}
                  </div>
                  <span className="text-[9px] text-muted-foreground tabular-nums">
                    {format(new Date(e.created_at), "MMM d, yyyy h:mm a")}
                  </span>
                </div>
                {e.subject && (
                  <p className="text-xs font-medium leading-snug">{e.subject}</p>
                )}
                {e.recipient_email && (
                  <p className="text-[10px] text-muted-foreground">
                    To: {e.recipient_name ? `${e.recipient_name} <${e.recipient_email}>` : e.recipient_email}
                  </p>
                )}
                {e.body && (
                  <details className="group">
                    <summary className="text-[10px] text-primary cursor-pointer hover:underline list-none">
                      View full content
                    </summary>
                    <pre className="mt-2 text-[10px] whitespace-pre-wrap font-sans bg-muted/40 p-2 rounded border max-h-64 overflow-y-auto leading-relaxed">
                      {e.body}
                    </pre>
                  </details>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

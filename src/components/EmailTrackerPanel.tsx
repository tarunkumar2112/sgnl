import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Mail, Eye, MousePointer, AlertTriangle, Loader2, Send, Zap, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useSidebarMode } from "@/hooks/useSidebarMode";

/* ── helpers ── */

function deliveryStatusBadge(d: any) {
  if (d.bounced_at) return <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" />Bounced</Badge>;
  if (d.clicked_at) return <Badge className="gap-1 bg-accent text-accent-foreground"><MousePointer className="h-3 w-3" />Clicked</Badge>;
  if (d.opened_at) return <Badge className="gap-1 bg-primary text-primary-foreground"><Eye className="h-3 w-3" />Opened</Badge>;
  if (d.email_status === "sent" || d.status === "sent") return <Badge variant="secondary" className="gap-1"><Mail className="h-3 w-3" />Sent</Badge>;
  return <Badge variant="outline">Link Only</Badge>;
}

function apolloStatusBadge(status: string) {
  if (status === "replied") return <Badge className="gap-1 bg-accent text-accent-foreground">Replied</Badge>;
  if (status === "bounced") return <Badge variant="destructive">Bounced</Badge>;
  if (status === "finished") return <Badge variant="secondary">Finished</Badge>;
  return <Badge variant="outline" className="capitalize">{status}</Badge>;
}

/* ── component ── */

export function EmailTrackerPanel() {
  const [tab, setTab] = useState("fund-updates");
  const [syncing, setSyncing] = useState(false);
  const queryClient = useQueryClient();
  const mode = useSidebarMode();
  const isClientMode = mode === "clients";

  const { data: clientEmails } = useQuery({
    queryKey: ["client-emails-tracker"],
    enabled: isClientMode,
    queryFn: async () => {
      const [investors, advisors] = await Promise.all([
        supabase.from("investors").select("email").neq("email", ""),
        supabase.from("investors").select("advisor_id").not("advisor_id", "is", null),
      ]);
      const investorEmails = (investors.data || []).map(i => i.email?.toLowerCase()).filter(Boolean);
      const advisorIds = [...new Set((advisors.data || []).map(a => a.advisor_id).filter(Boolean))];
      if (advisorIds.length > 0) {
        const { data: advisorProfiles } = await supabase
          .from("profiles")
          .select("email")
          .in("id", advisorIds as string[]);
        const advisorEmails = (advisorProfiles || []).map(p => p.email?.toLowerCase()).filter(Boolean);
        return new Set([...investorEmails, ...advisorEmails]);
      }
      return new Set(investorEmails);
    },
  });

  const { data: deliveries, isLoading: loadingDeliveries } = useQuery({
    queryKey: ["fund-update-deliveries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fund_update_deliveries")
        .select("*, fund_reports(display_name, slug)")
        .not("fund_report_id", "is", null)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: collateralDeliveries, isLoading: loadingCollateral } = useQuery({
    queryKey: ["collateral-deliveries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fund_update_deliveries")
        .select("*")
        .is("fund_report_id", null)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: enrollments, isLoading: loadingEnrollments } = useQuery({
    queryKey: ["apollo-enrollments-tracker"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("apollo_enrollments")
        .select("*, profiles:profile_id(full_name, email)")
        .order("enrolled_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const syncApolloStats = async () => {
    if (!enrollments?.length) return;
    setSyncing(true);
    try {
      const activeEnrollments = enrollments
        .filter((e: any) => e.apollo_contact_id)
        .map((e: any) => ({
          id: e.id,
          sequence_id: e.sequence_id,
          apollo_contact_id: e.apollo_contact_id,
        }));
      if (!activeEnrollments.length) {
        toast.info("No enrollments with Apollo contact IDs to sync");
        return;
      }
      const { data, error } = await supabase.functions.invoke("apollo-sequences", {
        body: { action: "sync_status", enrollments: activeEnrollments },
      });
      if (error) throw error;
      toast.success(`Synced ${data.results?.length || 0} enrollments from Apollo`);
      queryClient.invalidateQueries({ queryKey: ["apollo-enrollments-tracker"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to sync Apollo stats");
    } finally {
      setSyncing(false);
    }
  };

  const filterByClient = (items: any[] | null | undefined) => {
    if (!isClientMode || !clientEmails || !items) return items;
    return items.filter((d: any) => {
      const email = (d.recipient_email || d.profiles?.email || "").toLowerCase();
      return clientEmails.has(email);
    });
  };

  const filteredDeliveries = filterByClient(deliveries);
  const filteredCollateral = filterByClient(collateralDeliveries);
  const filteredEnrollments = filterByClient(enrollments);

  const totalSent = (filteredDeliveries?.length || 0) + (filteredCollateral?.length || 0);
  const totalOpened = (filteredDeliveries?.filter((d: any) => d.opened_at).length || 0) + (filteredCollateral?.filter((d: any) => d.opened_at).length || 0) + (filteredEnrollments?.reduce((a: number, e: any) => a + (e.emails_opened || 0), 0) || 0);
  const totalClicked = (filteredDeliveries?.filter((d: any) => d.clicked_at).length || 0) + (filteredCollateral?.filter((d: any) => d.clicked_at).length || 0);
  const totalBounced = (filteredDeliveries?.filter((d: any) => d.bounced_at).length || 0) + (filteredCollateral?.filter((d: any) => d.bounced_at).length || 0);

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Sent", value: totalSent, icon: Mail, color: "text-muted-foreground" },
          { label: "Opened", value: totalOpened, icon: Eye, color: "text-primary" },
          { label: "Clicked", value: totalClicked, icon: MousePointer, color: "text-accent" },
          { label: "Bounced", value: totalBounced, icon: AlertTriangle, color: "text-destructive" },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider mb-1">
              <s.icon className={`h-3.5 w-3.5 ${s.color}`} />
              {s.label}
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="fund-updates" className="gap-1.5">
            <Send className="h-3.5 w-3.5" />Fund Updates
            {filteredDeliveries && <span className="text-xs text-muted-foreground ml-1">({filteredDeliveries.length})</span>}
          </TabsTrigger>
          <TabsTrigger value="collateral" className="gap-1.5">
            <Mail className="h-3.5 w-3.5" />Collateral
            {filteredCollateral && <span className="text-xs text-muted-foreground ml-1">({filteredCollateral.length})</span>}
          </TabsTrigger>
          <TabsTrigger value="sequences" className="gap-1.5">
            <Zap className="h-3.5 w-3.5" />Sequences
            {filteredEnrollments && <span className="text-xs text-muted-foreground ml-1">({filteredEnrollments.length})</span>}
          </TabsTrigger>
        </TabsList>

        {/* Fund Updates Tab */}
        <TabsContent value="fund-updates">
          {loadingDeliveries ? (
            <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : !filteredDeliveries || filteredDeliveries.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Mail className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p>No fund update emails sent yet</p>
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Recipient</TableHead>
                    <TableHead>Fund</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Opens</TableHead>
                    <TableHead className="text-center">Clicks</TableHead>
                    <TableHead>Sent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDeliveries.map((d: any) => (
                    <TableRow key={d.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">{d.recipient_name}</div>
                        <div className="text-xs text-muted-foreground">{d.recipient_email}</div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {d.fund_reports?.display_name || "—"}
                      </TableCell>
                      <TableCell>{deliveryStatusBadge(d)}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{d.open_count}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{d.click_count}</TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(d.created_at), "MMM d, yyyy h:mm a")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Collateral Tab */}
        <TabsContent value="collateral">
          {loadingCollateral ? (
            <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : !filteredCollateral || filteredCollateral.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Mail className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p>No collateral sent yet</p>
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Recipient</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Opens</TableHead>
                    <TableHead className="text-center">Clicks</TableHead>
                    <TableHead>Sent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCollateral.map((d: any) => (
                    <TableRow key={d.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">{d.recipient_name}</div>
                        <div className="text-xs text-muted-foreground">{d.recipient_email}</div>
                      </TableCell>
                      <TableCell>{deliveryStatusBadge(d)}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{d.open_count}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{d.click_count}</TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(d.created_at), "MMM d, yyyy h:mm a")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Sequences Tab */}
        <TabsContent value="sequences">
          <div className="flex justify-end mb-3">
            <Button
              variant="outline"
              size="sm"
              onClick={syncApolloStats}
              disabled={syncing || !enrollments?.length}
              className="gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing…" : "Sync Outreach Metrics"}
            </Button>
          </div>
          {loadingEnrollments ? (
            <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : !filteredEnrollments || filteredEnrollments.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Zap className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p>No sequence enrollments yet</p>
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Contact</TableHead>
                    <TableHead>Sequence</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Sent</TableHead>
                    <TableHead className="text-center">Opened</TableHead>
                    <TableHead className="text-center">Replied</TableHead>
                    <TableHead>Enrolled</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnrollments.map((e: any) => (
                    <TableRow key={e.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">{e.profiles?.full_name || "—"}</div>
                        <div className="text-xs text-muted-foreground">{e.profiles?.email || "—"}</div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{e.sequence_name}</TableCell>
                      <TableCell>{apolloStatusBadge(e.status)}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{e.emails_sent}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{e.emails_opened}</TableCell>
                      <TableCell className="text-center font-mono text-sm">{e.emails_replied}</TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(e.enrolled_at), "MMM d, yyyy")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

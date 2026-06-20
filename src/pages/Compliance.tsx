import { useState, useMemo } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { useTeam } from "@/contexts/TeamContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  Shield, FileSearch, CheckCircle2, Download, CalendarIcon, Eye, Archive, AlertTriangle
} from "lucide-react";

// Mock audit log data (would come from DB in production)
const mockAuditLogs = [
  { id: "al1", table_name: "deals", action: "UPDATE", changed_at: "2026-03-04T14:30:00Z", old_data: { stage: "DD / Data Room" }, new_data: { stage: "Soft Circle", firm_name: "Pinnacle Family Advisors" } },
  { id: "al2", table_name: "deals", action: "UPDATE", changed_at: "2026-03-01T10:00:00Z", old_data: { stage: "Materials Sent" }, new_data: { stage: "DD / Data Room", firm_name: "Evergreen Wealth Mgmt" } },
  { id: "al3", table_name: "distributions", action: "INSERT", changed_at: "2026-02-28T16:00:00Z", old_data: null, new_data: { product_name: "Q4 2025 Performance Report", advisor_name: "Rebecca Torres", firm_name: "Pacific Coast Advisors" } },
  { id: "al4", table_name: "deals", action: "UPDATE", changed_at: "2026-02-28T09:00:00Z", old_data: { stage: "Soft Circle" }, new_data: { stage: "Legal/Funding", firm_name: "Harrington Wealth Partners" } },
  { id: "al5", table_name: "distributions", action: "INSERT", changed_at: "2026-02-25T10:00:00Z", old_data: null, new_data: { product_name: "Signl RE Fund IV Pitch Deck", advisor_name: "William Harrington III", firm_name: "Harrington Wealth Partners" } },
  { id: "al6", table_name: "distributions", action: "INSERT", changed_at: "2026-02-20T09:00:00Z", old_data: null, new_data: { product_name: "Signl Credit Fund II Overview", advisor_name: "David Chen", firm_name: "Summit Financial Group" } },
  { id: "al7", table_name: "deals", action: "INSERT", changed_at: "2026-01-20T12:00:00Z", old_data: null, new_data: { firm_name: "Meridian Capital Advisors", stage: "Initial Outreach", amount: "$3M" } },
  { id: "al8", table_name: "distributions", action: "INSERT", changed_at: "2026-02-15T14:30:00Z", old_data: null, new_data: { product_name: "Signl RE Fund IV Data Room", advisor_name: "Lisa Nguyen", firm_name: "Pinnacle Family Advisors" } },
  { id: "al9", table_name: "distributions", action: "INSERT", changed_at: "2026-03-01T11:00:00Z", old_data: null, new_data: { product_name: "Signl Infra Fund I Materials", advisor_name: "Elizabeth Chen", firm_name: "Harrington Wealth Partners" } },
];

// Mock distributions for review
const mockDistributions = [
  { id: "dist1", product_name: "Signl RE Fund IV Pitch Deck", advisor_name: "William Harrington III", firm_name: "Harrington Wealth Partners", sent_by: "Sean Westley", sent_at: "2026-02-25T10:00:00Z", reviewed: false, reviewed_by: null as string | null, reviewed_at: null as string | null },
  { id: "dist2", product_name: "Signl RE Fund IV Data Room", advisor_name: "Lisa Nguyen", firm_name: "Pinnacle Family Advisors", sent_by: "Sean Westley", sent_at: "2026-02-15T14:30:00Z", reviewed: false, reviewed_by: null as string | null, reviewed_at: null as string | null },
  { id: "dist3", product_name: "Signl Credit Fund II Overview", advisor_name: "David Chen", firm_name: "Summit Financial Group", sent_by: "Charles Petrie", sent_at: "2026-02-20T09:00:00Z", reviewed: true, reviewed_by: "CCO", reviewed_at: "2026-02-21T09:00:00Z" },
  { id: "dist4", product_name: "Signl Infra Fund I Materials", advisor_name: "Elizabeth Chen", firm_name: "Harrington Wealth Partners", sent_by: "Charles Petrie", sent_at: "2026-03-01T11:00:00Z", reviewed: false, reviewed_by: null, reviewed_at: null },
  { id: "dist5", product_name: "Q4 2025 Performance Report", advisor_name: "Rebecca Torres", firm_name: "Pacific Coast Advisors", sent_by: "Sean Westley", sent_at: "2026-02-28T16:00:00Z", reviewed: true, reviewed_by: "CCO", reviewed_at: "2026-03-01T08:00:00Z" },
];

const Compliance = () => {
  const { currentUser } = useTeam();
  const { toast } = useToast();
  const [distributions, setDistributions] = useState(mockDistributions);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");

  // Date range for export
  const [dateFrom, setDateFrom] = useState<Date | undefined>(new Date("2026-01-01"));
  const [dateTo, setDateTo] = useState<Date | undefined>(new Date("2026-03-05"));

  const isSuperuserOrAdmin = currentUser.role === "superuser" || currentUser.role === "admin";

  const pendingReviews = distributions.filter(d => !d.reviewed).length;

  const filteredLogs = useMemo(() => {
    return mockAuditLogs.filter(log => {
      const logDate = new Date(log.changed_at);
      if (dateFrom && logDate < dateFrom) return false;
      if (dateTo && logDate > new Date(dateTo.getTime() + 86400000)) return false;
      return true;
    });
  }, [dateFrom, dateTo]);

  const handleReview = (id: string) => {
    setReviewingId(id);
    setReviewNotes("");
    setReviewOpen(true);
  };

  const confirmReview = () => {
    if (!reviewingId) return;
    setDistributions(prev =>
      prev.map(d =>
        d.id === reviewingId
          ? { ...d, reviewed: true, reviewed_by: currentUser.name, reviewed_at: new Date().toISOString() }
          : d
      )
    );
    toast({ title: "Distribution reviewed", description: "Your sign-off has been recorded." });
    setReviewOpen(false);
    setReviewingId(null);
  };

  if (!isSuperuserOrAdmin) {
    return (
      <CRMLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <Card className="shadow-none border max-w-md">
            <CardContent className="p-8 text-center">
              <Shield className="h-10 w-10 text-destructive mx-auto mb-3" />
              <h2 className="text-lg font-semibold mb-1">Access Restricted</h2>
              <p className="text-sm text-muted-foreground">The Compliance Dashboard is only available to Superuser / CCO roles.</p>
            </CardContent>
          </Card>
        </div>
      </CRMLayout>
    );
  }

  const generateCSV = () => {
    const headers = ["Date", "Table", "Action", "Details"];
    const rows = filteredLogs.map(log => {
      const details = log.action === "UPDATE" && log.old_data && log.new_data
        ? `${log.new_data.firm_name || ""}: ${(log.old_data as any).stage || ""} → ${(log.new_data as any).stage || ""}`
        : log.action === "INSERT" && log.new_data
        ? `${(log.new_data as any).product_name || (log.new_data as any).firm_name || ""} - ${(log.new_data as any).advisor_name || ""}`
        : "Record removed";
      return [
        format(new Date(log.changed_at), "yyyy-MM-dd HH:mm"),
        log.table_name,
        log.action,
        `"${details}"`,
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `compliance-report-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Report downloaded", description: `${filteredLogs.length} records exported.` });
  };

  return (
    <CRMLayout>
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold flex items-center gap-2">
              <Shield className="h-5 w-5 text-destructive" />
              Compliance Dashboard
            </h1>
            <p className="text-muted-foreground text-xs mt-0.5">Supervisory oversight — Audit trail, distribution reviews & exam prep</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card className="shadow-none border">
            <CardContent className="p-4">
              <FileSearch className="h-4 w-4 text-muted-foreground mb-2" />
              <p className="text-2xl font-semibold font-display">{filteredLogs.length}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Audit Events</p>
            </CardContent>
          </Card>
          <Card className="shadow-none border">
            <CardContent className="p-4">
              <AlertTriangle className={`h-4 w-4 mb-2 ${pendingReviews > 0 ? "text-warning" : "text-muted-foreground"}`} />
              <p className="text-2xl font-semibold font-display">{pendingReviews}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Pending Reviews</p>
            </CardContent>
          </Card>
          <Card className="shadow-none border">
            <CardContent className="p-4">
              <CheckCircle2 className="h-4 w-4 text-success mb-2" />
              <p className="text-2xl font-semibold font-display">{distributions.filter(d => d.reviewed).length}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Reviewed</p>
            </CardContent>
          </Card>
          <Card className="shadow-none border">
            <CardContent className="p-4">
              <Archive className="h-4 w-4 text-muted-foreground mb-2" />
              <p className="text-2xl font-semibold font-display">0</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Archived Records</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="audit" className="space-y-4">
          <TabsList>
            <TabsTrigger value="audit" className="text-xs gap-1.5"><FileSearch className="h-3.5 w-3.5" /> Ghost Audit</TabsTrigger>
            <TabsTrigger value="reviews" className="text-xs gap-1.5">
              <Eye className="h-3.5 w-3.5" /> Distribution Reviews
              {pendingReviews > 0 && (
                <span className="ml-1 bg-warning/20 text-warning text-[10px] px-1.5 py-0.5 rounded-full">{pendingReviews}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="export" className="text-xs gap-1.5"><Download className="h-3.5 w-3.5" /> Exam Export</TabsTrigger>
          </TabsList>

          {/* Ghost Audit Tab */}
          <TabsContent value="audit">
            <Card className="shadow-none border">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold">Audit Trail — Deal Movements & Distributions</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary/30">
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Timestamp</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Table</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Action</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map(log => (
                      <TableRow key={log.id} className="hover:bg-accent/10">
                        <TableCell className="py-2 text-xs text-muted-foreground font-display">
                          {format(new Date(log.changed_at), "MMM d, yyyy HH:mm")}
                        </TableCell>
                        <TableCell className="py-2">
                          <Badge variant="outline" className={`text-[10px] ${
                            log.table_name === "deals" ? "bg-primary/10 text-primary border-primary/30" : "bg-success/10 text-success border-success/30"
                          }`}>
                            {log.table_name}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-2">
                          <Badge variant="outline" className={`text-[10px] ${
                            log.action === "INSERT" ? "bg-success/10 text-success border-success/30" :
                            log.action === "UPDATE" ? "bg-warning/10 text-warning border-warning/30" :
                            "bg-destructive/10 text-destructive border-destructive/30"
                          }`}>
                            {log.action}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-2 text-xs">
                          {log.action === "UPDATE" && log.old_data && log.new_data ? (
                            <span>
                              <span className="font-medium">{(log.new_data as any).firm_name}</span>
                              <span className="text-muted-foreground"> stage: </span>
                              <span className="line-through text-muted-foreground">{(log.old_data as any).stage}</span>
                              <span className="text-muted-foreground"> → </span>
                              <span className="font-medium">{(log.new_data as any).stage}</span>
                            </span>
                          ) : log.action === "INSERT" && log.new_data ? (
                            <span>
                              <span className="font-medium">{(log.new_data as any).product_name || (log.new_data as any).firm_name}</span>
                              {(log.new_data as any).advisor_name && (
                                <span className="text-muted-foreground"> → {(log.new_data as any).advisor_name}</span>
                              )}
                              {(log.new_data as any).amount && (
                                <span className="text-muted-foreground"> ({(log.new_data as any).amount})</span>
                              )}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">Record removed</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Distribution Reviews Tab */}
          <TabsContent value="reviews">
            <Card className="shadow-none border">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold">Supervisory Sign-off — Distribution Review</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary/30">
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Material</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Advisor</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Firm</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Sent By</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Sent</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium">Status</TableHead>
                      <TableHead className="text-[10px] uppercase tracking-wider font-medium text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {distributions.map(dist => (
                      <TableRow key={dist.id} className="hover:bg-accent/10">
                        <TableCell className="py-2 text-xs font-medium">{dist.product_name}</TableCell>
                        <TableCell className="py-2 text-xs text-muted-foreground">{dist.advisor_name}</TableCell>
                        <TableCell className="py-2 text-xs text-muted-foreground">{dist.firm_name}</TableCell>
                        <TableCell className="py-2 text-xs text-muted-foreground">{dist.sent_by}</TableCell>
                        <TableCell className="py-2 text-xs text-muted-foreground font-display">
                          {format(new Date(dist.sent_at), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="py-2">
                          {dist.reviewed ? (
                            <Badge variant="outline" className="text-[10px] bg-success/10 text-success border-success/30 gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Reviewed
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px] bg-warning/10 text-warning border-warning/30 gap-1">
                              <AlertTriangle className="h-3 w-3" /> Pending
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="py-2 text-right">
                          {dist.reviewed ? (
                            <span className="text-[10px] text-muted-foreground">
                              {dist.reviewed_by} · {dist.reviewed_at && format(new Date(dist.reviewed_at), "MMM d")}
                            </span>
                          ) : (
                            <Button variant="outline" size="sm" className="h-6 text-[10px] gap-1" onClick={() => handleReview(dist.id)}>
                              <CheckCircle2 className="h-3 w-3" /> Review
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Export Tab */}
          <TabsContent value="export">
            <Card className="shadow-none border">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold">Export Exam Report</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-4">
                <p className="text-xs text-muted-foreground">
                  Generate a CSV of all communications and deal movements for a selected date range. Suitable for regulatory exam preparation.
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">From</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className={cn("h-8 text-xs gap-1.5 w-[160px] justify-start", !dateFrom && "text-muted-foreground")}>
                          <CalendarIcon className="h-3.5 w-3.5" />
                          {dateFrom ? format(dateFrom, "MMM d, yyyy") : "Start date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus className={cn("p-3 pointer-events-auto")} />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">To</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className={cn("h-8 text-xs gap-1.5 w-[160px] justify-start", !dateTo && "text-muted-foreground")}>
                          <CalendarIcon className="h-3.5 w-3.5" />
                          {dateTo ? format(dateTo, "MMM d, yyyy") : "End date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus className={cn("p-3 pointer-events-auto")} />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="pt-4">
                    <Button size="sm" className="text-xs gap-1.5" onClick={generateCSV}>
                      <Download className="h-3.5 w-3.5" /> Download Exam Report
                    </Button>
                  </div>
                </div>
                <div className="p-3 bg-secondary/30 rounded border border-border">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{filteredLogs.length} records</span> in selected range · 
                    {filteredLogs.filter(l => l.table_name === "deals").length} deal movements · 
                    {filteredLogs.filter(l => l.table_name === "distributions").length} distributions
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Review Sign-off Modal */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Supervisory Review</DialogTitle>
            <DialogDescription>
              Confirm that you have reviewed the marketing material sent to this RIA.
            </DialogDescription>
          </DialogHeader>
          {reviewingId && (() => {
            const dist = distributions.find(d => d.id === reviewingId);
            if (!dist) return null;
            return (
              <div className="space-y-3">
                <div className="p-3 bg-secondary/30 rounded border border-border space-y-1">
                  <p className="text-xs"><span className="text-muted-foreground">Material:</span> <span className="font-medium">{dist.product_name}</span></p>
                  <p className="text-xs"><span className="text-muted-foreground">Advisor:</span> {dist.advisor_name}</p>
                  <p className="text-xs"><span className="text-muted-foreground">Firm:</span> {dist.firm_name}</p>
                  <p className="text-xs"><span className="text-muted-foreground">Sent by:</span> {dist.sent_by} on {format(new Date(dist.sent_at), "MMM d, yyyy")}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Review Notes (optional)</p>
                  <Textarea value={reviewNotes} onChange={e => setReviewNotes(e.target.value)} placeholder="Any observations or concerns..." className="text-xs" rows={3} />
                </div>
              </div>
            );
          })()}
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReviewOpen(false)}>Cancel</Button>
            <Button size="sm" className="gap-1.5" onClick={confirmReview}>
              <CheckCircle2 className="h-3.5 w-3.5" /> Sign Off
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CRMLayout>
  );
};

export default Compliance;

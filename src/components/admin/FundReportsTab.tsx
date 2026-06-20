import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, FileText, Send, Loader2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { SendFundUpdateModal } from "./SendFundUpdateModal";

interface FundReport {
  id: string;
  slug: string;
  display_name: string;
  subtitle: string | null;
  strategy_aum: string | null;
  inception: string | null;
  minimum: string | null;
  annualized_itd: number | null;
  total_invested: number | null;
  audio_url: string | null;
  audio_duration: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

interface FormData {
  slug: string;
  display_name: string;
  subtitle: string;
  strategy_aum: string;
  inception: string;
  minimum: string;
  annualized_itd: string;
  total_invested: string;
  audio_url: string;
  audio_duration: string;
  status: string;
}

const defaultForm: FormData = {
  slug: "", display_name: "", subtitle: "", strategy_aum: "",
  inception: "", minimum: "", annualized_itd: "", total_invested: "",
  audio_url: "", audio_duration: "", status: "active",
};

export function FundReportsTab() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<FundReport | null>(null);
  const [deleting, setDeleting] = useState<FundReport | null>(null);
  const [form, setForm] = useState<FormData>(defaultForm);
  const [sendModal, setSendModal] = useState<{ open: boolean; fund: FundReport | null }>({ open: false, fund: null });
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await supabase.functions.invoke("sync-strategies");
      if (res.error) throw new Error(res.error.message);
      const d = res.data;
      const fundMsg = `Funds: ${d.funds.created} new, ${d.funds.updated} updated`;
      const portMsg = `Portfolios: ${d.portfolios.created} new, ${d.portfolios.updated} updated`;
      toast({ title: "Sync complete", description: `${fundMsg} · ${portMsg}` });
      qc.invalidateQueries({ queryKey: ["fund-reports"] });
      qc.invalidateQueries({ queryKey: ["model-portfolios"] });
    } catch (e: any) {
      toast({ title: "Sync failed", description: e.message, variant: "destructive" });
    } finally {
      setIsSyncing(false);
    }
  };

  const { data: reports, isLoading } = useQuery({
    queryKey: ["fund-reports"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fund_reports")
        .select("*")
        .order("display_name");
      if (error) throw error;
      return data as FundReport[];
    },
  });

  const createMut = useMutation({
    mutationFn: async (d: FormData) => {
      const { error } = await supabase.from("fund_reports").insert({
        slug: d.slug, display_name: d.display_name,
        subtitle: d.subtitle || null, strategy_aum: d.strategy_aum || null,
        inception: d.inception || null, minimum: d.minimum || null,
        annualized_itd: d.annualized_itd ? parseFloat(d.annualized_itd) : null,
        total_invested: d.total_invested ? parseFloat(d.total_invested) : null,
        audio_url: d.audio_url || null, audio_duration: d.audio_duration || null,
        status: d.status,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["fund-reports"] }); toast({ title: "Fund report created" }); closeDialog(); },
    onError: (e: any) => toast({ title: "Failed to create", description: e.message, variant: "destructive" }),
  });

  const updateMut = useMutation({
    mutationFn: async ({ id, d }: { id: string; d: FormData }) => {
      const { error } = await supabase.from("fund_reports").update({
        slug: d.slug, display_name: d.display_name,
        subtitle: d.subtitle || null, strategy_aum: d.strategy_aum || null,
        inception: d.inception || null, minimum: d.minimum || null,
        annualized_itd: d.annualized_itd ? parseFloat(d.annualized_itd) : null,
        total_invested: d.total_invested ? parseFloat(d.total_invested) : null,
        audio_url: d.audio_url || null, audio_duration: d.audio_duration || null,
        status: d.status,
      }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["fund-reports"] }); toast({ title: "Fund report updated" }); closeDialog(); },
    onError: (e: any) => toast({ title: "Failed to update", description: e.message, variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("fund_reports").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["fund-reports"] }); toast({ title: "Fund report deleted" }); setIsDeleteOpen(false); setDeleting(null); },
    onError: (e: any) => toast({ title: "Failed to delete", description: e.message, variant: "destructive" }),
  });

  const openCreate = () => { setEditing(null); setForm(defaultForm); setIsDialogOpen(true); };
  const openEdit = (r: FundReport) => {
    setEditing(r);
    setForm({
      slug: r.slug, display_name: r.display_name, subtitle: r.subtitle || "",
      strategy_aum: r.strategy_aum || "", inception: r.inception || "", minimum: r.minimum || "",
      annualized_itd: r.annualized_itd?.toString() || "", total_invested: r.total_invested?.toString() || "",
      audio_url: r.audio_url || "", audio_duration: r.audio_duration || "", status: r.status,
    });
    setIsDialogOpen(true);
  };
  const closeDialog = () => { setIsDialogOpen(false); setEditing(null); setForm(defaultForm); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.slug || !form.display_name) { toast({ title: "Slug and Display Name are required", variant: "destructive" }); return; }
    editing ? updateMut.mutate({ id: editing.id, d: form }) : createMut.mutate(form);
  };

  const fmtMoney = (v: number | null) => {
    if (!v) return "—";
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
    return `$${v.toFixed(0)}`;
  };

  const isSubmitting = createMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-primary/10">
            <FileText className="w-5 h-5 text-primary" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Fund Reports</h2>
            <p className="text-sm text-muted-foreground">Manage fund report pages and hero metrics</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleSync} disabled={isSyncing} className="gap-2">
            <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
            Sync from Prism
          </Button>
          <Button onClick={openCreate} className="gap-2">
            <Plus className="w-4 h-4" /> Add Fund Report
          </Button>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden bg-card">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : reports && reports.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>AUM</TableHead>
                <TableHead>ITD Return</TableHead>
                <TableHead>Total Invested</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground">{r.display_name}</p>
                      {r.subtitle && <p className="text-xs text-muted-foreground">{r.subtitle}</p>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="text-xs bg-muted px-2 py-1 rounded">{r.slug}</code>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{r.strategy_aum || "—"}</TableCell>
                  <TableCell>
                    {r.annualized_itd !== null ? (
                      <span className="text-emerald-600 font-medium">+{r.annualized_itd}%</span>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="font-medium">{fmtMoney(r.total_invested)}</TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Select
                      value={r.status}
                      onValueChange={(v) => updateMut.mutate({
                        id: r.id,
                        d: { slug: r.slug, display_name: r.display_name, subtitle: r.subtitle || "", strategy_aum: r.strategy_aum || "", inception: r.inception || "", minimum: r.minimum || "", annualized_itd: r.annualized_itd?.toString() || "", total_invested: r.total_invested?.toString() || "", audio_url: r.audio_url || "", audio_duration: r.audio_duration || "", status: v },
                      })}
                    >
                      <SelectTrigger className="h-7 w-[110px] text-xs border-none shadow-none bg-transparent p-0 focus:ring-0">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          r.status === "active" ? "bg-emerald-100 text-emerald-700"
                          : r.status === "closed" ? "bg-amber-100 text-amber-700"
                          : "bg-muted text-muted-foreground"
                        }`}>{r.status}</span>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                        <SelectItem value="pipeline">Pipeline</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {format(new Date(r.updated_at), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Send Update"
                        onClick={() => setSendModal({ open: true, fund: r })}>
                        <Send className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Edit"
                        onClick={() => openEdit(r)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10" title="Delete"
                        onClick={() => { setDeleting(r); setIsDeleteOpen(true); }}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <FileText className="w-10 h-10 mb-3 opacity-50" />
            <p>No fund reports found</p>
            <Button variant="link" onClick={openCreate} className="mt-2">Create your first fund report</Button>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Fund Report" : "Create Fund Report"}</DialogTitle>
            <DialogDescription>{editing ? "Update the fund report details below." : "Enter the details for the new fund report."}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input id="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="pipes-fund" />
                <p className="text-xs text-muted-foreground">URL path: /reports/{form.slug || "..."}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="pipeline">Pipeline</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="display_name">Display Name *</Label>
              <Input id="display_name" value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} placeholder="Signl PIPEs Fund" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input id="subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Private Investment in Public Equity" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="strategy_aum">Strategy AUM</Label>
                <Input id="strategy_aum" value={form.strategy_aum} onChange={(e) => setForm({ ...form, strategy_aum: e.target.value })} placeholder="$750M+" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inception">Inception</Label>
                <Input id="inception" value={form.inception} onChange={(e) => setForm({ ...form, inception: e.target.value })} placeholder="April 2009" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minimum">Minimum Investment</Label>
                <Input id="minimum" value={form.minimum} onChange={(e) => setForm({ ...form, minimum: e.target.value })} placeholder="$100,000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="annualized_itd">Annualized ITD (%)</Label>
                <Input id="annualized_itd" type="number" step="0.1" value={form.annualized_itd} onChange={(e) => setForm({ ...form, annualized_itd: e.target.value })} placeholder="22.8" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="total_invested">Total Invested ($)</Label>
                <Input id="total_invested" type="number" step="1" value={form.total_invested} onChange={(e) => setForm({ ...form, total_invested: e.target.value })} placeholder="5000000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="audio_duration">Audio Duration</Label>
                <Input id="audio_duration" value={form.audio_duration} onChange={(e) => setForm({ ...form, audio_duration: e.target.value })} placeholder="2:11" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="audio_url">Audio URL</Label>
              <Input id="audio_url" value={form.audio_url} onChange={(e) => setForm({ ...form, audio_url: e.target.value })} placeholder="/audio/briefing.m4a" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {editing ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Fund Report</DialogTitle>
            <DialogDescription>Are you sure you want to delete "{deleting?.display_name}"? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleting && deleteMut.mutate(deleting.id)} disabled={deleteMut.isPending}>
              {deleteMut.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Fund Update Modal */}
      {sendModal.fund && (
        <SendFundUpdateModal
          open={sendModal.open}
          onOpenChange={(open) => setSendModal({ ...sendModal, open })}
          fundId={sendModal.fund.id}
          fundName={sendModal.fund.display_name}
        />
      )}
    </div>
  );
}

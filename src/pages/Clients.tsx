import { useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useImpersonate } from "@/contexts/ImpersonateContext";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Search, Plus, User, ChevronLeft, Upload, Trash2 } from "lucide-react";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";
import { CSVImportModal, type ColumnConfig } from "@/components/CSVImportModal";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { InlineEditField } from "@/components/InlineEditField";

type Client = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  company: string;
  aum: number;
  aum_display: string;
  city: string;
  state: string;
  status: string;
  notes: string | null;
  created_at: string;
  allocation_pct: number;
  opportunity_aum: number;
  opportunity_aum_display: string;
};

function formatAum(aum: number): string {
  if (aum >= 1_000_000_000) return `$${(aum / 1_000_000_000).toFixed(1)}B`;
  if (aum >= 1_000_000) return `$${(aum / 1_000_000).toFixed(0)}M`;
  if (aum >= 1_000) return `$${(aum / 1_000).toFixed(0)}K`;
  return `$${aum}`;
}

function parseAumInput(val: string): number {
  const num = parseFloat(val.replace(/[^0-9.]/g, "")) || 0;
  if (val.toLowerCase().includes("b")) return num * 1_000_000_000;
  if (val.toLowerCase().includes("m")) return num * 1_000_000;
  if (val.toLowerCase().includes("k")) return num * 1_000;
  return num;
}

const Clients = () => {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Client | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", company: "", aum_display: "", city: "", state: "", allocation_pct: "5", opportunity_aum_display: "" });
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: currentProfile } = useCurrentProfile();
  const { impersonating } = useImpersonate();
  const isAdmin = !impersonating && (currentProfile?.role === 'admin' || currentProfile?.role === 'superuser' || currentProfile?.email === 'swestley@kellyparkcapital.com');
  const effectiveProfileId = impersonating?.id || currentProfile?.id;

  const handleDeleteClient = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from("clients").delete().eq("id", deleteTarget.id);
    setDeleting(false);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }
    if (selected?.id === deleteTarget.id) setSelected(null);
    setDeleteTarget(null);
    await queryClient.invalidateQueries({ queryKey: ["clients"] });
    toast({ title: "Deleted", description: `${deleteTarget.full_name} removed.` });
  };

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .order("full_name");
      if (error) throw error;
      return (data || []) as Client[];
    },
  });

  const ownedClients = isAdmin
    ? clients
    : clients.filter(c => (c as any).created_by === effectiveProfileId);

  const filtered = ownedClients.filter(c =>
    !search || c.full_name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || c.company.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async () => {
    if (!form.full_name.trim()) return;
    const totalAum = parseAumInput(form.aum_display);
    const pct = parseFloat(form.allocation_pct) || 5;
    const oppAum = form.opportunity_aum_display ? parseAumInput(form.opportunity_aum_display) : Math.round(totalAum * (pct / 100));
    const oppDisplay = form.opportunity_aum_display || formatAum(oppAum);

    const { error } = await supabase.from("clients").insert({
      full_name: form.full_name,
      email: form.email,
      phone: form.phone,
      company: form.company,
      aum_display: form.aum_display,
      aum: totalAum,
      city: form.city,
      state: form.state,
      allocation_pct: pct,
      opportunity_aum: oppAum,
      opportunity_aum_display: oppDisplay,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Client added", description: `${form.full_name} has been added.` });
    setForm({ full_name: "", email: "", phone: "", company: "", aum_display: "", city: "", state: "", allocation_pct: "5", opportunity_aum_display: "" });
    setAddOpen(false);
    queryClient.invalidateQueries({ queryKey: ["clients"] });
  };

  if (selected) {
    return (
      <>
      <CRMLayout>
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" className="text-xs h-7 gap-1 text-muted-foreground" onClick={() => setSelected(null)}>
              <ChevronLeft className="h-3 w-3" /> Back to Clients
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteTarget(selected)}>
              <Trash2 className="h-3 w-3" /> Delete
            </Button>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center shrink-0">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold text-sm">{selected.full_name}</h2>
              <p className="text-[10px] text-muted-foreground">{selected.company}</p>
            </div>
            <Badge variant="secondary" className="text-[10px]">{selected.status}</Badge>
          </div>
          <Card className="shadow-none border">
            <CardContent className="p-4 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="font-medium">{selected.email}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span className="font-medium">{selected.phone}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Company</span><span className="font-medium">{selected.company}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Total AUM</span><span className="font-medium font-display">{selected.aum_display}</span></div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Allocation %</span>
                <InlineEditField
                  value={String(selected.allocation_pct ?? 5)}
                  suffix="%"
                  onSave={async (val) => {
                    const pct = parseFloat(val) || 5;
                    const oppAum = Math.round((selected.aum || 0) * (pct / 100));
                    const oppDisplay = formatAum(oppAum);
                    await supabase.from("clients").update({ allocation_pct: pct, opportunity_aum: oppAum, opportunity_aum_display: oppDisplay }).eq("id", selected.id);
                    setSelected({ ...selected, allocation_pct: pct, opportunity_aum: oppAum, opportunity_aum_display: oppDisplay });
                    queryClient.invalidateQueries({ queryKey: ["clients"] });
                  }}
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Opportunity AUM</span>
                <InlineEditField
                  value={selected.opportunity_aum_display || formatAum(selected.opportunity_aum || 0)}
                  onSave={async (val) => {
                    await supabase.from("clients").update({ opportunity_aum_display: val }).eq("id", selected.id);
                    setSelected({ ...selected, opportunity_aum_display: val });
                    queryClient.invalidateQueries({ queryKey: ["clients"] });
                  }}
                />
              </div>
              <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span className="font-medium">{selected.city}{selected.state ? `, ${selected.state}` : ""}</span></div>
              {selected.notes && (
                <div className="pt-2 border-t border-border">
                  <span className="text-muted-foreground block mb-1">Notes</span>
                  <p className="text-foreground">{selected.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </CRMLayout>
      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.full_name || "client"}?`}
        description="This will permanently remove this client record."
        onConfirm={handleDeleteClient}
        loading={deleting}
      />
      </>
    );
  }

  return (
    <>
    <CRMLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight">Direct Clients</h1>
            <p className="text-xs text-muted-foreground">{clients.length} client{clients.length !== 1 ? "s" : ""}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1" onClick={() => setImportOpen(true)}>
              <Upload className="h-3 w-3" /> Import CSV
            </Button>
            <Button size="sm" className="h-8 text-xs gap-1" onClick={() => setAddOpen(true)}>
              <Plus className="h-3 w-3" /> Add Client
            </Button>
          </div>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input className="pl-8 h-8 text-xs" placeholder="Search clients..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="border rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-secondary/50 border-b">
                <th className="text-left p-3 font-medium text-muted-foreground">CLIENT</th>
                <th className="text-left p-3 font-medium text-muted-foreground">COMPANY</th>
                <th className="text-left p-3 font-medium text-muted-foreground">LOCATION</th>
                <th className="text-left p-3 font-medium text-muted-foreground">TOTAL AUM</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">OPPORTUNITY</th>
                <th className="text-left p-3 font-medium text-muted-foreground">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="border-b"><td colSpan={6} className="p-3"><Skeleton className="h-4 w-full" /></td></tr>
              ))}
              {!isLoading && filtered.map(c => (
                <tr key={c.id} className="border-b hover:bg-secondary/20 cursor-pointer transition-colors" onClick={() => setSelected(c)}>
                  <td className="p-3">
                    <div className="font-medium">{c.full_name}</div>
                    <div className="text-muted-foreground">{c.email}</div>
                  </td>
                  <td className="p-3">{c.company}</td>
                  <td className="p-3">{c.city}{c.state ? `, ${c.state}` : ""}</td>
                  <td className="p-3 font-display">{c.aum_display}</td>
                  <td className="p-3 font-display text-primary hidden md:table-cell">{c.opportunity_aum_display || "—"}</td>
                  <td className="p-3"><Badge variant="secondary" className="text-[10px]">{c.status}</Badge></td>
                </tr>
              ))}
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No clients found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="text-sm font-semibold">Add Direct Client</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input className="h-8 text-xs" placeholder="Full name *" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
            <Input className="h-8 text-xs" placeholder="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <Input className="h-8 text-xs" placeholder="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            <Input className="h-8 text-xs" placeholder="Company" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
            <Input className="h-8 text-xs" placeholder="Total AUM (e.g. $5M)" value={form.aum_display} onChange={e => setForm(f => ({ ...f, aum_display: e.target.value }))} />
            <div className="flex gap-2">
              <Input className="h-8 text-xs w-24" placeholder="Alloc %" value={form.allocation_pct} onChange={e => setForm(f => ({ ...f, allocation_pct: e.target.value }))} />
              <Input className="h-8 text-xs flex-1" placeholder="Opportunity AUM (auto-calc)" value={form.opportunity_aum_display} onChange={e => setForm(f => ({ ...f, opportunity_aum_display: e.target.value }))} />
            </div>
            <div className="flex gap-2">
              <Input className="h-8 text-xs" placeholder="City" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
              <Input className="h-8 text-xs w-20" placeholder="State" value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button size="sm" className="text-xs h-8" onClick={handleAdd} disabled={!form.full_name.trim()}>Add Client</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CSVImportModal
        open={importOpen}
        onOpenChange={setImportOpen}
        tableName="clients"
        title="Import Direct Clients"
        columns={[
          { key: "full_name", label: "Full Name", aliases: ["full_name", "name", "full name", "client name", "client"], required: true },
          { key: "email", label: "Email", aliases: ["email", "e-mail", "email address"] },
          { key: "phone", label: "Phone", aliases: ["phone", "phone number", "tel", "telephone"] },
          { key: "company", label: "Company", aliases: ["company", "firm", "firm name", "company name"] },
          { key: "aum_display", label: "AUM", aliases: ["aum", "aum_display", "assets", "assets under management"] },
          { key: "city", label: "City", aliases: ["city"] },
          { key: "state", label: "State", aliases: ["state", "st"] },
          { key: "assigned_to", label: "Assigned To", aliases: ["assigned_to", "assigned to", "rep", "representative", "team member"] },
        ]}
        extraFields={{ assigned_to: "Charles Petrie" }}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ["clients"] })}
      />
    </CRMLayout>
    <DeleteConfirmDialog
      open={!!deleteTarget}
      onOpenChange={(open) => !open && setDeleteTarget(null)}
      title={`Delete ${deleteTarget?.full_name || "client"}?`}
      description="This will permanently remove this client record."
      onConfirm={handleDeleteClient}
      loading={deleting}
    />
    </>
  );
};

export default Clients;

import { useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Plus, Filter, MoreHorizontal, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";
import { InlineEditField } from "@/components/InlineEditField";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type InvestorRow = {
  id: string;
  full_name: string;
  email: string;
  company: string;
  phone: string;
  status: string;
  aum_display: string;
  investor_type: string;
};

const statusColors: Record<string, string> = {
  Active: "bg-success/15 text-success border-success/30",
  New: "bg-accent/15 text-accent-foreground border-accent/30",
  Pending: "bg-warning/15 text-warning-foreground border-warning/30",
  Inactive: "bg-muted text-muted-foreground border-border",
};

const Contacts = () => {
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<InvestorRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from("clients").delete().eq("id", deleteTarget.id);
    setDeleting(false);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }
    setDeleteTarget(null);
    selectedIds.delete(deleteTarget.id);
    setSelectedIds(new Set(selectedIds));
    await queryClient.invalidateQueries({ queryKey: ["investors"] });
    toast({ title: "Deleted", description: `${deleteTarget.full_name || "Investor"} removed.` });
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setBulkDeleting(true);
    const ids = [...selectedIds];
    const { error } = await supabase.from("clients").delete().in("id", ids);
    setBulkDeleting(false);
    if (error) {
      toast({ title: "Bulk delete failed", description: error.message, variant: "destructive" });
      return;
    }
    setBulkDeleteOpen(false);
    setSelectedIds(new Set());
    await queryClient.invalidateQueries({ queryKey: ["investors"] });
    toast({ title: "Deleted", description: `${ids.length} investor${ids.length !== 1 ? "s" : ""} removed.` });
  };

  const { data: investors = [], isLoading } = useQuery({
    queryKey: ["investors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("id, full_name, email, company, phone, status, aum_display, investor_type")
        .neq("investor_type", "")
        .order("full_name");
      if (error) throw error;
      return (data || []) as unknown as InvestorRow[];
    },
  });

  const filtered = investors.filter(
    (inv) =>
      !search ||
      inv.full_name.toLowerCase().includes(search.toLowerCase()) ||
      inv.company.toLowerCase().includes(search.toLowerCase()) ||
      inv.email.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAllVisible = () => setSelectedIds(new Set(filtered.map(i => i.id)));
  const clearSelection = () => setSelectedIds(new Set());

  const updateField = async (id: string, field: string, value: string) => {
    const { error } = await supabase
      .from("clients")
      .update({ [field]: value } as any)
      .eq("id", id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["investors"] });
    toast({ title: "Updated" });
  };

  return (
    <>
    <CRMLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display tracking-tight">Investors</h1>
            <p className="text-muted-foreground text-sm mt-1">{filtered.length} investor relationships</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 w-48 bg-card border h-9 text-sm" />
            </div>
            <Button variant="outline" size="sm" className="h-9">
              <Filter className="h-3.5 w-3.5 mr-1.5" /> Filter
            </Button>
            <Button size="sm" className="h-9 bg-primary text-primary-foreground">
              <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Investor
            </Button>
          </div>
        </div>

        {/* Selection Action Bar */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-lg px-4 py-2.5">
            <Checkbox
              checked={selectedIds.size === filtered.length && filtered.length > 0}
              onCheckedChange={(checked) => checked ? selectAllVisible() : clearSelection()}
            />
            <span className="text-xs font-medium">{selectedIds.size} investor{selectedIds.size !== 1 ? "s" : ""} selected</span>
            <div className="flex-1" />
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
              onClick={() => setBulkDeleteOpen(true)}
            >
              <Trash2 className="h-3 w-3" /> Delete ({selectedIds.size})
            </Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={clearSelection}>Clear</Button>
          </div>
        )}

        <Card className="shadow-none border">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-sm">
                No investors found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-secondary/50">
                      <th className="py-3 px-3 w-10">
                        <Checkbox
                          checked={selectedIds.size === filtered.length && filtered.length > 0}
                          onCheckedChange={(checked) => checked ? selectAllVisible() : clearSelection()}
                        />
                      </th>
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider">Firm</th>
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">Type</th>
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Contact</th>
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Phone</th>
                      <th className="text-left py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                      <th className="text-right py-3 px-5 font-medium text-muted-foreground text-xs uppercase tracking-wider">AUM</th>
                      <th className="py-3 px-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((inv) => (
                      <tr key={inv.id} className={`border-b last:border-0 hover:bg-secondary/30 transition-colors ${selectedIds.has(inv.id) ? "bg-primary/5" : ""}`}>
                        <td className="py-3 px-3">
                          <Checkbox
                            checked={selectedIds.has(inv.id)}
                            onCheckedChange={() => toggleSelection(inv.id)}
                          />
                        </td>
                        <td className="py-3 px-5">
                          <div>
                            <InlineEditField value={inv.company} placeholder="Firm name" className="w-44" onSave={(val) => updateField(inv.id, "company", val.trim())} />
                            <p className="text-xs text-muted-foreground">
                              <InlineEditField value={inv.email} placeholder="Email" className="w-48" onSave={(val) => updateField(inv.id, "email", val.trim())} />
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-5 text-muted-foreground hidden lg:table-cell">
                          <InlineEditField value={inv.investor_type} placeholder="Type" className="w-28" onSave={(val) => updateField(inv.id, "investor_type", val.trim())} />
                        </td>
                        <td className="py-3 px-5 text-muted-foreground hidden md:table-cell">
                          <InlineEditField value={inv.full_name} placeholder="Contact name" className="w-36" onSave={(val) => updateField(inv.id, "full_name", val.trim())} />
                        </td>
                        <td className="py-3 px-5 text-muted-foreground hidden md:table-cell">
                          <InlineEditField value={inv.phone} placeholder="Phone" className="w-32" onSave={(val) => updateField(inv.id, "phone", val.trim())} />
                        </td>
                        <td className="py-3 px-5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[inv.status] || statusColors.Inactive}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right">
                          <InlineEditField value={inv.aum_display} placeholder="AUM" className="w-20 text-right" onSave={(val) => updateField(inv.id, "aum_display", val.trim())} />
                        </td>
                        <td className="py-3 px-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="p-1 rounded hover:bg-secondary transition-colors">
                                <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleteTarget(inv)}>
                                <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </CRMLayout>
    <DeleteConfirmDialog
      open={!!deleteTarget}
      onOpenChange={(open) => !open && setDeleteTarget(null)}
      title={`Delete ${deleteTarget?.full_name || "investor"}?`}
      description="This will permanently remove this investor record."
      onConfirm={handleDelete}
      loading={deleting}
    />
    <DeleteConfirmDialog
      open={bulkDeleteOpen}
      onOpenChange={setBulkDeleteOpen}
      title={`Delete ${selectedIds.size} investor${selectedIds.size !== 1 ? "s" : ""}?`}
      description={`This will permanently remove ${selectedIds.size} selected investor${selectedIds.size !== 1 ? "s" : ""}. This cannot be undone.`}
      onConfirm={handleBulkDelete}
      loading={bulkDeleting}
    />
    </>
  );
};

export default Contacts;

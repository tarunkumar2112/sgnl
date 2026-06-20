import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import type { Database } from "@/integrations/supabase/types";

type ContactType = Database["public"]["Enums"]["contact_type"];

const CONTACT_CATEGORIES: { value: ContactType; label: string }[] = [
  { value: "wealth_advisor", label: "Wealth Advisor" },
  { value: "prospect_advisor", label: "Prospect Advisor" },
  { value: "family_office", label: "Family Office" },
  { value: "friend_of_firm", label: "Friend of Firm (Fund Contact)" },
  { value: "service_provider", label: "Service Provider" },
];

interface AddContactModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultCategory?: ContactType;
  invalidateKeys?: string[][];
}

export function AddContactModal({ open, onOpenChange, defaultCategory = "wealth_advisor", invalidateKeys }: AddContactModalProps) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    job_title: "",
    phone: "",
    firm_name: "",
    contact_type: defaultCategory,
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const reset = () => setForm({ first_name: "", last_name: "", email: "", job_title: "", phone: "", firm_name: "", contact_type: defaultCategory });

  const handleSave = async () => {
    const fullName = `${form.first_name} ${form.last_name}`.trim();
    if (!fullName || !form.email) {
      toast({ title: "Missing fields", description: "Name and email are required.", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      // Resolve firm if provided
      let firmId: string | null = null;
      if (form.firm_name.trim()) {
        const { data: existing } = await supabase
          .from("firms")
          .select("id")
          .ilike("name", form.firm_name.trim())
          .limit(1);

        if (existing?.length) {
          firmId = existing[0].id;
        } else {
          const { data: newFirm } = await supabase
            .from("firms")
            .insert({ name: form.firm_name.trim(), status: "Prospect", tier: 2 })
            .select("id")
            .single();
          if (newFirm) firmId = newFirm.id;
        }
      }

      const initials = ((form.first_name[0] || "") + (form.last_name[0] || "")).toUpperCase() || "??";

      const { error } = await supabase.from("profiles").insert({
        full_name: fullName,
        email: form.email.trim(),
        job_title: form.job_title.trim() || null,
        phone: form.phone.trim() || null,
        contact_type: form.contact_type as ContactType,
        firm_id: firmId,
        avatar_initials: initials,
      });

      if (error) throw error;

      toast({ title: "Contact added", description: `${fullName} added as ${CONTACT_CATEGORIES.find(c => c.value === form.contact_type)?.label}` });

      // Invalidate relevant queries
      const keys = invalidateKeys || [["fund-contacts"], ["advisors"], ["service-providers"], ["family-offices"]];
      for (const key of keys) {
        queryClient.invalidateQueries({ queryKey: key });
      }
      queryClient.invalidateQueries({ queryKey: ["contacts-for-enrollment"] });

      reset();
      onOpenChange(false);
    } catch (err: unknown) {
      toast({ title: "Failed to add contact", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Add Contact
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">First Name *</Label>
              <Input
                placeholder="John"
                value={form.first_name}
                onChange={(e) => setForm(f => ({ ...f, first_name: e.target.value }))}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Last Name *</Label>
              <Input
                placeholder="Smith"
                value={form.last_name}
                onChange={(e) => setForm(f => ({ ...f, last_name: e.target.value }))}
                className="h-9 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Email *</Label>
            <Input
              type="email"
              placeholder="john@example.com"
              value={form.email}
              onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
              className="h-9 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Category</Label>
            <Select value={form.contact_type} onValueChange={(v) => setForm(f => ({ ...f, contact_type: v as ContactType }))}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONTACT_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Job Title</Label>
            <Input
              placeholder="Managing Director"
              value={form.job_title}
              onChange={(e) => setForm(f => ({ ...f, job_title: e.target.value }))}
              className="h-9 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Phone</Label>
            <Input
              placeholder="(555) 123-4567"
              value={form.phone}
              onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
              className="h-9 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Firm Name</Label>
            <Input
              placeholder="Acme Wealth Management"
              value={form.firm_name}
              onChange={(e) => setForm(f => ({ ...f, firm_name: e.target.value }))}
              className="h-9 text-sm"
            />
            <p className="text-[10px] text-muted-foreground">Will match existing firm or create new one</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <UserPlus className="h-4 w-4 mr-1.5" />}
            Add Contact
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

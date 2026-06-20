import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function AddInvestorModal({ open, onOpenChange, onSuccess }: Props) {
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState("");
  const [investorType, setInvestorType] = useState<"direct" | "advised">("direct");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [aum, setAum] = useState("");
  const [formidiumId, setFormidiumId] = useState("");
  const [notes, setNotes] = useState("");
  const [advisorId, setAdvisorId] = useState<string>("");
  const [firmId, setFirmId] = useState<string>("");
  const { data: currentProfile } = useCurrentProfile();

  // Load advisors for the dropdown
  const { data: advisors = [] } = useQuery({
    queryKey: ["client-advisor-options"],
    queryFn: async () => {
      // Get distinct advisor IDs that are linked to existing investors
      const { data: investorRows } = await supabase
        .from("investors")
        .select("advisor_id")
        .not("advisor_id", "is", null);
      const advisorIds = [...new Set((investorRows || []).map((r) => r.advisor_id).filter(Boolean))] as string[];
      if (!advisorIds.length) return [];
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", advisorIds)
        .order("full_name");
      return data || [];
    },
    enabled: open && investorType === "advised",
  });

  // Load firms for the dropdown
  const { data: firms = [] } = useQuery({
    queryKey: ["client-firm-options"],
    queryFn: async () => {
      const { data: investorRows } = await supabase
        .from("investors")
        .select("firm_id")
        .not("firm_id", "is", null);
      const firmIds = [...new Set((investorRows || []).map((r) => r.firm_id).filter(Boolean))] as string[];
      if (!firmIds.length) return [];
      const { data } = await supabase.from("firms").select("id, name").in("id", firmIds).order("name");
      return data || [];
    },
    enabled: open && investorType === "advised",
  });

  const parseAum = (val: string): { aum: number; aum_display: string } => {
    const clean = val.replace(/[$,\s]/g, "").toLowerCase();
    let multiplier = 1;
    let num = clean;
    if (clean.endsWith("b")) { multiplier = 1_000_000_000; num = clean.slice(0, -1); }
    else if (clean.endsWith("m")) { multiplier = 1_000_000; num = clean.slice(0, -1); }
    else if (clean.endsWith("k")) { multiplier = 1_000; num = clean.slice(0, -1); }
    const parsed = parseFloat(num) * multiplier;
    if (isNaN(parsed)) return { aum: 0, aum_display: val };
    return { aum: parsed, aum_display: val };
  };

  const reset = () => {
    setFullName(""); setEmail(""); setPhone(""); setAum(""); setNotes("");
    setAdvisorId(""); setFirmId(""); setInvestorType("direct"); setFormidiumId("");
  };

  const handleSave = async () => {
    if (!fullName.trim()) { toast.error("Name is required"); return; }
    setSaving(true);
    const aumParsed = parseAum(aum);
    const { error } = await supabase.from("investors").insert({
      full_name: fullName.trim(),
      investor_type: investorType,
      email: email.trim(),
      phone: phone.trim() || null,
      ...aumParsed,
      formidium_id: formidiumId.trim() || null,
      notes: notes.trim() || null,
      advisor_id: investorType === "advised" && advisorId ? advisorId : null,
      firm_id: investorType === "advised" && firmId ? firmId : null,
      created_by: currentProfile?.id || null,
      owner_id: currentProfile?.id || null,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`${fullName} added`);
    reset();
    onOpenChange(false);
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Add Investor</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Formidium ID <span className="text-muted-foreground">(optional)</span></Label>
            <Input value={formidiumId} onChange={(e) => setFormidiumId(e.target.value)} placeholder="e.g. INVCSD1234567" className="h-8 text-xs font-mono" />
          </div>
          <div>
            <Label className="text-xs">Full Name *</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-8 text-xs" />
          </div>
          <div>
            <Label className="text-xs">Type</Label>
            <Select value={investorType} onValueChange={(v) => setInvestorType(v as "direct" | "advised")}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="direct">Direct</SelectItem>
                <SelectItem value="advised">Advised</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {investorType === "advised" && (
            <>
              <div>
                <Label className="text-xs">Advisor</Label>
                <Select value={advisorId} onValueChange={setAdvisorId}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select advisor…" /></SelectTrigger>
                  <SelectContent>
                    {advisors.map((a) => (
                      <SelectItem key={a.id} value={a.id}>{a.full_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Firm</Label>
                <Select value={firmId} onValueChange={setFirmId}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select firm…" /></SelectTrigger>
                  <SelectContent>
                    {firms.map((f) => (
                      <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-xs">Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-8 text-xs" />
            </div>
          </div>
          <div>
            <Label className="text-xs">AUM</Label>
            <Input value={aum} onChange={(e) => setAum(e.target.value)} placeholder="e.g. $5M" className="h-8 text-xs" />
          </div>
          <div>
            <Label className="text-xs">Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="text-xs min-h-[60px]" />
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full" size="sm">
            {saving ? "Saving…" : "Add Investor"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

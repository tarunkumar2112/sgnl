import { useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useTeam, roleLabels, roleBadgeColors, type TeamRole } from "@/contexts/TeamContext";
import { kanbanDeals } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UserPlus, ArrowRightLeft, Shield, Eye, Users, Lock, UserCheck, Loader2, Mail, Copy, Check } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";

const TeamManagement = () => {
  const { currentUser, bulkReassign, dealOwnership } = useTeam();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch only team members with auth accounts (created via invite or signup)
  const { data: teamProfiles = [] } = useQuery({
    queryKey: ["team-profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, role, avatar_initials, user_id, data_visibility")
        .not("user_id", "is", null)
        .order("full_name");
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch advisor contacts with their owner info
  const { data: advisorContacts = [], isLoading: contactsLoading } = useQuery({
    queryKey: ["advisor-contacts-ownership"],
    queryFn: async () => {
      const all: any[] = [];
      let from = 0;
      const PAGE = 1000;
      while (true) {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, email, owner_id, firm_id, firms:firm_id(name)")
          .eq("contact_type", "wealth_advisor")
          .order("full_name")
          .range(from, from + PAGE - 1);
        if (error) throw error;
        if (!data?.length) break;
        all.push(...data);
        if (data.length < PAGE) break;
        from += PAGE;
      }
      return all as { id: string; full_name: string; email: string; owner_id: string | null; firm_id: string | null; firms: { name: string } | null }[];
    },
  });

  const [assignOwner, setAssignOwner] = useState<string>("all");
  const [contactSearch, setContactSearch] = useState("");
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());
  const [bulkAssignTo, setBulkAssignTo] = useState("");
  const [assigning, setAssigning] = useState(false);

  // Invite modal
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamRole>("junior_sales");
  const [inviteMessage, setInviteMessage] = useState("");
  const [inviteSending, setInviteSending] = useState(false);
  const [inviteResult, setInviteResult] = useState<{ password: string; email: string } | null>(null);
  const [copiedPassword, setCopiedPassword] = useState(false);
  
  const { data: currentProfile } = useCurrentProfile();

  // Reassign modal
  const [reassignOpen, setReassignOpen] = useState(false);
  const [reassignFrom, setReassignFrom] = useState("");
  const [reassignTo, setReassignTo] = useState("");

  if (currentUser.role !== "admin") {
    return (
      <CRMLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <Card className="shadow-none border max-w-md">
            <CardContent className="p-8 text-center">
              <Shield className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <h2 className="text-lg font-semibold mb-1">Access Restricted</h2>
              <p className="text-sm text-muted-foreground">Team Management is only available to Admin users.</p>
            </CardContent>
          </Card>
        </div>
      </CRMLayout>
    );
  }

  const getMemberPipelineValue = (memberId: string) => {
    const memberDealIds = Object.entries(dealOwnership)
      .filter(([, ownerId]) => ownerId === memberId)
      .map(([dealId]) => dealId);
    return kanbanDeals
      .filter(d => memberDealIds.includes(d.id))
      .reduce((sum, d) => sum + parseFloat(d.amount.replace(/[$M,]/g, "")), 0);
  };

  const getMemberDealCount = (memberId: string) => {
    return Object.values(dealOwnership).filter(id => id === memberId).length;
  };

  const handleInvite = async () => {
    if (!inviteEmail || !inviteName) return;
    setInviteSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("invite-team-member", {
        body: {
          name: inviteName,
          email: inviteEmail,
          role: inviteRole,
          personalMessage: inviteMessage || undefined,
          senderName: currentProfile?.full_name || "Signl IR Team",
          appUrl: window.location.origin,
        },
      });
      if (error) throw error;
      if (!data.success) throw new Error(data.error);
      
      setInviteResult({ password: data.tempPassword, email: inviteEmail });
      toast({ title: "Welcome email sent! ✉️", description: `${inviteName} will receive their login credentials.` });
      queryClient.invalidateQueries({ queryKey: ["team-profiles"] });
    } catch (err: any) {
      toast({ title: "Invite failed", description: err.message, variant: "destructive" });
    } finally {
      setInviteSending(false);
    }
  };

  const resetInviteModal = () => {
    setInviteEmail("");
    setInviteName("");
    setInviteRole("junior_sales");
    setInviteMessage("");
    setInviteResult(null);
    setCopiedPassword(false);
    setInviteOpen(false);
  };

  const handleReassign = () => {
    if (!reassignFrom || !reassignTo || reassignFrom === reassignTo) return;
    const count = getMemberDealCount(reassignFrom);
    const fromName = teamProfiles.find(m => m.id === reassignFrom)?.full_name || "";
    const toName = teamProfiles.find(m => m.id === reassignTo)?.full_name || "";
    bulkReassign(reassignFrom, reassignTo);
    toast({ title: "Leads reassigned", description: `${count} deals transferred from ${fromName} to ${toName}.` });
    setReassignFrom("");
    setReassignTo("");
    setReassignOpen(false);
  };

  const reassignFromCount = reassignFrom ? getMemberDealCount(reassignFrom) : 0;


  const filteredContacts = advisorContacts.filter(c => {
    const matchesSearch = !contactSearch || c.full_name.toLowerCase().includes(contactSearch.toLowerCase()) || c.email.toLowerCase().includes(contactSearch.toLowerCase());
    const matchesOwner = assignOwner === "all" || (assignOwner === "unassigned" ? !c.owner_id : c.owner_id === assignOwner);
    return matchesSearch && matchesOwner;
  });

  return (
    <CRMLayout>
      <div className="max-w-6xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Team Management</h1>
            <p className="text-muted-foreground text-xs mt-0.5">Manage your sales team, roles, and data visibility</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={() => setReassignOpen(true)}>
              <ArrowRightLeft className="h-3.5 w-3.5" /> Bulk Reassign
            </Button>
            <Button size="sm" className="text-xs gap-1.5" onClick={() => setInviteOpen(true)}>
              <UserPlus className="h-3.5 w-3.5" /> Invite New Member
            </Button>
          </div>
        </div>

        {/* Team Roster */}
        <Card className="shadow-none border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              Team Roster
              <span className="text-[10px] bg-secondary text-muted-foreground px-1.5 py-0.5 rounded-full font-normal">
                {teamProfiles.length} members
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-secondary/30">
                  <TableHead className="text-[10px] uppercase tracking-wider font-medium">Member</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider font-medium">Role</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider font-medium">Email</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider font-medium">Status</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider font-medium">
                    <div className="flex items-center gap-1">
                      <Shield className="h-3 w-3" />
                      Data Access
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teamProfiles.map(tp => {
                  const initials = tp.avatar_initials || tp.full_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
                  const role = (tp.role || "junior_sales") as TeamRole;
                  const hasAccount = !!tp.user_id;
                  const isAdmin = role === "admin";
                  return (
                    <TableRow key={tp.id} className="hover:bg-accent/10">
                      <TableCell className="py-2.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="text-[10px] bg-secondary">{initials}</AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium">{tp.full_name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-2.5">
                        <Badge variant="outline" className={`text-[10px] ${roleBadgeColors[role] || ""}`}>
                          {roleLabels[role] || role}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-2.5 text-xs text-muted-foreground">{tp.email}</TableCell>
                      <TableCell className="py-2.5">
                        <Badge variant="outline" className={`text-[10px] ${hasAccount ? "bg-success/15 text-success border-success/30" : "bg-warning/15 text-warning border-warning/30"}`}>
                          {hasAccount ? "Active" : "Invited"}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-2.5">
                        {isAdmin ? (
                          <span className="text-[10px] text-muted-foreground italic">Full access (admin)</span>
                        ) : currentProfile?.role === "admin" || currentProfile?.role === "superuser" ? (
                          <Select
                            value={(tp as any).data_visibility || "own-only"}
                            onValueChange={async (val) => {
                              const { error } = await supabase
                                .from("profiles")
                                .update({ data_visibility: val } as any)
                                .eq("id", tp.id);
                              if (error) {
                                toast({ title: "Error", description: error.message, variant: "destructive" });
                                return;
                              }
                              queryClient.invalidateQueries({ queryKey: ["team-profiles"] });
                              toast({ title: "Access updated", description: `${tp.full_name} → ${val === "all" ? "Full Visibility" : val === "shared" ? "Team Shared" : "Own Only"}` });
                            }}
                          >
                            <SelectTrigger className="h-7 text-[10px] w-36">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="own-only" className="text-xs">
                                <div className="flex items-center gap-1.5"><Lock className="h-3 w-3" /> Own Only</div>
                              </SelectItem>
                              <SelectItem value="shared" className="text-xs">
                                <div className="flex items-center gap-1.5"><Users className="h-3 w-3" /> Team Shared</div>
                              </SelectItem>
                              <SelectItem value="all" className="text-xs">
                                <div className="flex items-center gap-1.5"><Eye className="h-3 w-3" /> Full Visibility</div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">
                            {(tp as any).data_visibility === "all" ? "Full Visibility" : (tp as any).data_visibility === "shared" ? "Team Shared" : "Own Only"}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Contact Ownership Assignment */}
        <Card className="shadow-none border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <UserCheck className="h-3.5 w-3.5 text-primary" />
              Contact Ownership
              <span className="text-[10px] bg-secondary text-muted-foreground px-1.5 py-0.5 rounded-full font-normal">
                {advisorContacts.length} advisors
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Search contacts…"
                value={contactSearch}
                onChange={e => setContactSearch(e.target.value)}
                className="h-8 text-xs max-w-xs"
              />
              <Select value={assignOwner} onValueChange={setAssignOwner}>
                <SelectTrigger className="h-8 text-xs w-48">
                  <SelectValue placeholder="Filter by owner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Owners</SelectItem>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {teamProfiles.map(tp => (
                    <SelectItem key={tp.id} value={tp.id}>{tp.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedContacts.size > 0 && (
                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-[10px] text-muted-foreground">{selectedContacts.size} selected →</span>
                  <Select value={bulkAssignTo} onValueChange={setBulkAssignTo}>
                    <SelectTrigger className="h-8 text-xs w-44">
                      <SelectValue placeholder="Assign to…" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamProfiles.map(tp => (
                        <SelectItem key={tp.id} value={tp.id}>{tp.full_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    className="h-8 text-xs"
                    disabled={!bulkAssignTo || assigning}
                    onClick={async () => {
                      setAssigning(true);
                      const ids = Array.from(selectedContacts);
                      const { error } = await supabase
                        .from("profiles")
                        .update({ owner_id: bulkAssignTo } as any)
                        .in("id", ids);
                      setAssigning(false);
                      if (error) {
                        toast({ title: "Error", description: error.message, variant: "destructive" });
                        return;
                      }
                      const ownerName = teamProfiles.find(t => t.id === bulkAssignTo)?.full_name;
                      toast({ title: "Contacts reassigned", description: `${ids.length} contacts assigned to ${ownerName}.` });
                      setSelectedContacts(new Set());
                      setBulkAssignTo("");
                      queryClient.invalidateQueries({ queryKey: ["advisor-contacts-ownership"] });
                      queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
                    }}
                  >
                    {assigning ? <Loader2 className="h-3 w-3 animate-spin" /> : "Assign"}
                  </Button>
                </div>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto border rounded">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/30">
                    <TableHead className="w-8 text-center">
                      <Checkbox
                        checked={selectedContacts.size > 0 && selectedContacts.size === filteredContacts.length}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedContacts(new Set(filteredContacts.map(c => c.id)));
                          } else {
                            setSelectedContacts(new Set());
                          }
                        }}
                      />
                    </TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium">Contact</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium">Firm</TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-medium">Assigned To</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContacts.slice(0, 100).map(contact => {
                    const owner = teamProfiles.find(t => t.id === contact.owner_id);
                    return (
                      <TableRow key={contact.id} className="hover:bg-accent/10">
                        <TableCell className="text-center py-1.5">
                          <Checkbox
                            checked={selectedContacts.has(contact.id)}
                            onCheckedChange={(checked) => {
                              setSelectedContacts(prev => {
                                const next = new Set(prev);
                                checked ? next.add(contact.id) : next.delete(contact.id);
                                return next;
                              });
                            }}
                          />
                        </TableCell>
                        <TableCell className="py-1.5">
                          <div className="text-xs font-medium">{contact.full_name}</div>
                          <div className="text-[10px] text-muted-foreground">{contact.email}</div>
                        </TableCell>
                        <TableCell className="py-1.5 text-xs text-muted-foreground">
                          {contact.firms?.name || "—"}
                        </TableCell>
                        <TableCell className="py-1.5">
                          <Select
                            value={contact.owner_id || ""}
                            onValueChange={async (newOwnerId) => {
                              const { error } = await supabase
                                .from("profiles")
                                .update({ owner_id: newOwnerId } as any)
                                .eq("id", contact.id);
                              if (error) {
                                toast({ title: "Error", description: error.message, variant: "destructive" });
                                return;
                              }
                              queryClient.invalidateQueries({ queryKey: ["advisor-contacts-ownership"] });
                              queryClient.invalidateQueries({ queryKey: ["profiles-advisors"] });
                            }}
                          >
                            <SelectTrigger className="h-7 text-[10px] w-36">
                              <SelectValue placeholder="Unassigned" />
                            </SelectTrigger>
                            <SelectContent>
                              {teamProfiles.map(tp => (
                                <SelectItem key={tp.id} value={tp.id}>{tp.full_name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            {filteredContacts.length > 100 && (
              <p className="text-[10px] text-muted-foreground">Showing first 100 of {filteredContacts.length} contacts. Use search to narrow results.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Invite Modal */}
      <Dialog open={inviteOpen} onOpenChange={(open) => { if (!open) resetInviteModal(); else setInviteOpen(true); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              {inviteResult ? "Invitation Sent!" : "Invite New Member"}
            </DialogTitle>
            <DialogDescription>
              {inviteResult
                ? "The welcome email has been sent with login credentials."
                : "Add a new team member. They'll receive a branded welcome email with login credentials."}
            </DialogDescription>
          </DialogHeader>

          {inviteResult ? (
            <div className="space-y-4">
              <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                <p className="text-sm text-primary font-medium mb-2">✅ Account created & email sent</p>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email:</span>
                    <span className="font-medium">{inviteResult.email}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Temp Password:</span>
                    <div className="flex items-center gap-1.5">
                      <code className="bg-white px-2 py-0.5 rounded border text-xs font-mono">{inviteResult.password}</code>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => {
                          navigator.clipboard.writeText(inviteResult.password);
                          setCopiedPassword(true);
                          setTimeout(() => setCopiedPassword(false), 2000);
                        }}
                      >
                        {copiedPassword ? <Check className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button size="sm" onClick={resetInviteModal}>Done</Button>
              </DialogFooter>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs">Full Name</Label>
                  <Input value={inviteName} onChange={e => setInviteName(e.target.value)} placeholder="e.g. Charles Petrie" className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Email Address</Label>
                  <Input value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="cpetrie@kellyparkcapital.com" className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs">Role</Label>
                  <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as TeamRole)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="senior_sales">Senior Sales</SelectItem>
                      <SelectItem value="junior_sales">Junior Sales</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Personal Welcome Message <span className="text-muted-foreground">(optional)</span></Label>
                  <Textarea
                    value={inviteMessage}
                    onChange={e => setInviteMessage(e.target.value)}
                    placeholder="Welcome to the team! Looking forward to working with you..."
                    className="mt-1 text-xs min-h-[80px]"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" size="sm" onClick={resetInviteModal}>Cancel</Button>
                <Button size="sm" onClick={handleInvite} disabled={!inviteEmail || !inviteName || inviteSending} className="gap-1.5">
                  {inviteSending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
                  {inviteSending ? "Sending…" : "Send Welcome Email"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reassign Modal */}
      <Dialog open={reassignOpen} onOpenChange={setReassignOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Bulk Reassign Leads</DialogTitle>
            <DialogDescription>Transfer all deals from one team member to another.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Transfer from</Label>
              <Select value={reassignFrom} onValueChange={setReassignFrom}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select member" />
                </SelectTrigger>
                <SelectContent>
                  {teamProfiles.filter(m => m.role !== "admin").map(m => (
                    <SelectItem key={m.id} value={m.id}>{m.full_name} ({getMemberDealCount(m.id)} deals)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Transfer to</Label>
              <Select value={reassignTo} onValueChange={setReassignTo}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select member" />
                </SelectTrigger>
                <SelectContent>
                  {teamProfiles.filter(m => m.id !== reassignFrom && m.role !== "admin").map(m => (
                    <SelectItem key={m.id} value={m.id}>{m.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {reassignFrom && reassignTo && (
              <div className="p-3 bg-warning/10 border border-warning/30 rounded text-xs text-warning">
                This will transfer <strong>{reassignFromCount} deals</strong> from {teamProfiles.find(m => m.id === reassignFrom)?.full_name} to {teamProfiles.find(m => m.id === reassignTo)?.full_name}.
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReassignOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleReassign} disabled={!reassignFrom || !reassignTo || reassignFrom === reassignTo}>
              Reassign {reassignFromCount} Deals
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CRMLayout>
  );
};

export default TeamManagement;

import { useState } from "react";
import { CheckCircle2, Circle, ArrowRight, Users, Loader2, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CRMLayout } from "@/components/CRMLayout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type HubSpotOwner = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
};

const prepItems = [
  {
    id: "auth",
    title: "Set Up User Authentication",
    description: "Enable auth so RLS policies work properly. Profiles table requires auth.uid() for inserts/updates.",
    done: false,
  },
  {
    id: "owner-mapping",
    title: "Build Owner Mapping",
    description: "Map HubSpot Owner IDs to your CRM's user_id on the profiles table, so contacts are assigned to the right team members.",
    done: false,
  },
  {
    id: "company-firm-linking",
    title: "Company ↔ Firm Linking Strategy",
    description: "Decide how HubSpot company associations map to the firms table (by name match, CRD, or a lookup table).",
    done: false,
  },
  {
    id: "field-mapping",
    title: "Review Field Mapping",
    description: "Confirm which HubSpot properties to sync — phone, company association, deal owner, custom properties, etc.",
    done: false,
  },
  {
    id: "dedup",
    title: "Deduplication Strategy",
    description: "The 399 contacts already imported may overlap with existing profiles. Decide: merge by email, keep both, or clean up before re-syncing.",
    done: false,
  },
];

export default function HubSpotSyncPrep() {
  const completed = prepItems.filter((i) => i.done).length;
  const [owners, setOwners] = useState<HubSpotOwner[]>([]);
  const [loadingOwners, setLoadingOwners] = useState(false);
  const [showOwners, setShowOwners] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{ created: number; updated: number } | null>(null);

  const fetchOwners = async () => {
    setLoadingOwners(true);
    try {
      const { data, error } = await supabase.functions.invoke("list-hubspot-owners");
      if (error) throw error;
      setOwners(data.owners ?? []);
      setShowOwners(true);
      toast.success(`Found ${data.owners?.length ?? 0} HubSpot owners`);
    } catch (err) {
      toast.error("Failed to fetch HubSpot owners");
      console.error(err);
    } finally {
      setLoadingOwners(false);
    }
  };

  const syncSeanContacts = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("sync-hubspot", {
        body: { type: "contacts", owner_id: "134717363" },
      });
      if (error) throw error;
      setSyncResult(data.contacts);
      if (data.errors?.length > 0) {
        toast.error(`Sync completed with errors: ${data.errors.join(", ")}`);
      } else {
        toast.success(`Synced! ${data.contacts.created} created, ${data.contacts.updated} updated`);
      }
    } catch (err) {
      toast.error("Sync failed");
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <CRMLayout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">HubSpot Sync Prep</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Complete these items before re-enabling the HubSpot sync. {completed}/{prepItems.length} done.
          </p>
        </div>

        {/* Single-user Sync */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="py-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm text-foreground flex items-center gap-2">
                  <Download className="h-4 w-4 text-primary" />
                  Sync Sean Westley's Contacts
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Pull only contacts owned by Sean (Owner ID: 134717363) from HubSpot into Advisors.
                </p>
              </div>
              <Button size="sm" onClick={syncSeanContacts} disabled={syncing}>
                {syncing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Syncing…
                  </>
                ) : (
                  "Sync Now"
                )}
              </Button>
            </div>
            {syncResult && (
              <div className="rounded-md bg-muted px-3 py-2 text-xs text-foreground">
                ✅ <strong>{syncResult.created}</strong> contacts created, <strong>{syncResult.updated}</strong> updated
              </div>
            )}
          </CardContent>
        </Card>

        {/* Owner Lookup */}
        <Card className="border-muted">
          <CardContent className="py-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm text-foreground flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  HubSpot Owner Lookup
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Find Owner IDs for other team members.
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={fetchOwners} disabled={loadingOwners}>
                {loadingOwners ? <Loader2 className="h-4 w-4 animate-spin" /> : "Fetch Owners"}
              </Button>
            </div>

            {showOwners && owners.length > 0 && (
              <div className="border rounded-md overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Owner ID</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Name</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Email</th>
                    </tr>
                  </thead>
                  <tbody>
                    {owners.map((owner) => (
                      <tr key={owner.id} className="border-t">
                        <td className="px-3 py-2 font-mono text-foreground">{owner.id}</td>
                        <td className="px-3 py-2 text-foreground">{owner.firstName} {owner.lastName}</td>
                        <td className="px-3 py-2 text-muted-foreground">{owner.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {showOwners && owners.length === 0 && (
              <p className="text-xs text-muted-foreground">No owners found.</p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-3">
          {prepItems.map((item, i) => (
            <Card key={item.id} className={item.done ? "opacity-60" : ""}>
              <CardContent className="flex items-start gap-4 py-4">
                <div className="mt-0.5">
                  {item.done ? (
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground/40" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm text-foreground">
                    {i + 1}. {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                </div>
                {!item.done && <ArrowRight className="h-4 w-4 text-muted-foreground/40 mt-1" />}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-dashed">
          <CardContent className="py-4">
            <p className="text-xs text-muted-foreground">
              <strong>Current status:</strong> 399 HubSpot contacts synced to Advisors. Companies sync paused. Cron jobs disabled. Edge function <code>sync-hubspot</code> is ready to re-enable.
            </p>
          </CardContent>
        </Card>
      </div>
    </CRMLayout>
  );
}

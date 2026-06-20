import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { useImpersonate } from "@/contexts/ImpersonateContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, EyeOff } from "lucide-react";

export function ImpersonateDropdown() {
  const { data: currentProfile } = useCurrentProfile();
  const { impersonating, setImpersonating } = useImpersonate();

  const isAdmin = currentProfile?.role === "admin" || currentProfile?.role === "superuser" || currentProfile?.email === "swestley@kellyparkcapital.com";

  const { data: teamMembers = [] } = useQuery({
    queryKey: ["team-members-impersonate"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role, data_visibility")
        .not("user_id", "is", null)
        .in("role", ["admin", "superuser", "senior_sales", "junior_sales"])
        .order("full_name");
      if (error) throw error;
      return data as { id: string; full_name: string; role: string; data_visibility: string }[];
    },
    enabled: isAdmin,
  });

  if (!isAdmin) return null;

  return (
    <div className="flex items-center gap-1.5">
      {impersonating ? (
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-warning/15 border border-warning/30">
          <Eye className="h-3 w-3 text-warning" />
          <span className="text-[10px] font-medium text-warning">Viewing as</span>
        </div>
      ) : null}
      <Select
        value={impersonating?.id || "admin"}
        onValueChange={(val) => {
          if (val === "admin") {
            setImpersonating(null);
          } else {
            const member = teamMembers.find((m) => m.id === val);
            if (member) setImpersonating(member);
          }
        }}
      >
        <SelectTrigger className="h-7 w-40 text-[10px] gap-1 border-dashed">
          {impersonating ? (
            <Eye className="h-3 w-3 text-warning shrink-0" />
          ) : (
            <EyeOff className="h-3 w-3 text-muted-foreground shrink-0" />
          )}
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="admin" className="text-xs">
            <span className="font-medium">Admin View</span>
            <span className="text-muted-foreground ml-1">(all data)</span>
          </SelectItem>
          {teamMembers
            .filter((m) => m.id !== currentProfile?.id)
            .map((m) => (
              <SelectItem key={m.id} value={m.id} className="text-xs">
                <span>{m.full_name}</span>
                <span className="text-muted-foreground ml-1">
                  ({m.data_visibility === "all" ? "Full" : m.data_visibility === "shared" ? "Shared" : "Own"})
                </span>
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
    </div>
  );
}

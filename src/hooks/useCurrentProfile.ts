import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type CurrentProfile = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  user_id: string;
};

export function useCurrentProfile() {
  return useQuery({
    queryKey: ["current-profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, role, user_id")
        .eq("user_id", user.id)
        .single();
      if (error) throw error;
      return data as CurrentProfile;
    },
    staleTime: 5 * 60 * 1000,
  });
}

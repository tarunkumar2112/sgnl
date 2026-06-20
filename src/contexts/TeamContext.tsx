import React, { createContext, useContext, useState, useCallback } from "react";
import { kanbanDeals } from "@/data/mockData";

export type TeamRole = "admin" | "senior_sales" | "junior_sales" | "superuser";
export type DataSharingMode = "own-only" | "shared" | "all";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  avatarInitials: string;
  sharedWith: string[]; // member IDs this person shares data with
};

type TeamContextType = {
  currentUser: TeamMember;
  setCurrentUser: (member: TeamMember) => void;
  members: TeamMember[];
  dataSharingMode: DataSharingMode;
  setDataSharingMode: (mode: DataSharingMode) => void;
  inviteMember: (email: string, role: TeamRole, name: string) => void;
  removeMember: (id: string) => void;
  bulkReassign: (fromId: string, toId: string) => void;
  dealOwnership: Record<string, string>; // dealId -> memberId
  getVisibleDealIds: () => string[];
  toggleShareWith: (memberId: string, targetId: string) => void;
};

const defaultMembers: TeamMember[] = [
  { id: "tm1", name: "Sean Westley", email: "swestley@kellyparkcapital.com", role: "admin", avatarInitials: "SW", sharedWith: [] },
  { id: "tm2", name: "Charles Petrie", email: "cpertrie@kellyparkcapital.com", role: "senior_sales", avatarInitials: "CP", sharedWith: [] },
];

// Assign existing deals to team members
const defaultOwnership: Record<string, string> = {
  d1: "tm1",  // Sean
  d2: "tm1",
  d3: "tm2",  // Charles
  d4: "tm1",
  d5: "tm2",
  d6: "tm2",
  d7: "tm2",
  d8: "tm1",
  d9: "tm1",
  d10: "tm2",
};

const TeamContext = createContext<TeamContextType | undefined>(undefined);

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const [members, setMembers] = useState<TeamMember[]>(defaultMembers);
  const [currentUser, setCurrentUser] = useState<TeamMember>(defaultMembers[0]);
  const [dataSharingMode, setDataSharingMode] = useState<DataSharingMode>("all");
  const [dealOwnership, setDealOwnership] = useState<Record<string, string>>(defaultOwnership);

  const inviteMember = useCallback((email: string, role: TeamRole, name: string) => {
    const initials = name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
    const newMember: TeamMember = {
      id: `tm${Date.now()}`,
      name,
      email,
      role,
      avatarInitials: initials,
      sharedWith: [],
    };
    setMembers(prev => [...prev, newMember]);
  }, []);

  const removeMember = useCallback((id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  }, []);

  const bulkReassign = useCallback((fromId: string, toId: string) => {
    setDealOwnership(prev => {
      const updated = { ...prev };
      Object.keys(updated).forEach(dealId => {
        if (updated[dealId] === fromId) {
          updated[dealId] = toId;
        }
      });
      return updated;
    });
  }, []);

  const toggleShareWith = useCallback((memberId: string, targetId: string) => {
    setMembers(prev => prev.map(m => {
      if (m.id !== memberId) return m;
      const shared = m.sharedWith.includes(targetId)
        ? m.sharedWith.filter(id => id !== targetId)
        : [...m.sharedWith, targetId];
      return { ...m, sharedWith: shared };
    }));
  }, []);

  const getVisibleDealIds = useCallback(() => {
    const allDealIds = Object.keys(dealOwnership);

    // Admin sees everything
    if (currentUser.role === "admin") return allDealIds;

    if (dataSharingMode === "all") return allDealIds;

    if (dataSharingMode === "own-only") {
      return allDealIds.filter(id => dealOwnership[id] === currentUser.id);
    }

    // shared mode
    const visibleOwners = [currentUser.id, ...currentUser.sharedWith];
    return allDealIds.filter(id => visibleOwners.includes(dealOwnership[id]));
  }, [currentUser, dataSharingMode, dealOwnership]);

  return (
    <TeamContext.Provider value={{
      currentUser,
      setCurrentUser,
      members,
      dataSharingMode,
      setDataSharingMode,
      inviteMember,
      removeMember,
      bulkReassign,
      dealOwnership,
      getVisibleDealIds,
      toggleShareWith,
    }}>
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const context = useContext(TeamContext);
  if (!context) throw new Error("useTeam must be used within TeamProvider");
  return context;
}

export const roleLabels: Record<TeamRole, string> = {
  admin: "Admin",
  superuser: "Superuser / CCO",
  senior_sales: "Senior Sales",
  junior_sales: "Junior Sales",
};

export const roleBadgeColors: Record<TeamRole, string> = {
  admin: "bg-primary/15 text-primary border-primary/30",
  superuser: "bg-destructive/15 text-destructive border-destructive/30",
  senior_sales: "bg-success/15 text-success border-success/30",
  junior_sales: "bg-warning/15 text-warning border-warning/30",
};

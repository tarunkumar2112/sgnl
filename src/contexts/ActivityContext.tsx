import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type TimelineEntry = {
  type: "note" | "email" | "call" | "meeting";
  content: string;
  date: string;
  user: string;
  advisorId: string;
  advisorName: string;
  firmId: string;
  summary?: string;
};

export type FollowUpTask = {
  id: string;
  advisorId: string;
  advisorName: string;
  firmName: string;
  note: string;
  dueDate: string;
  done: boolean;
  createdAt: string;
  dealId?: string;
  stage?: string;
  fund?: string;
};

export type TeamFeedEvent = {
  id: string;
  type: "package_sent" | "deal_moved" | "note_logged";
  user: string;
  description: string;
  firmName: string;
  timestamp: string;
  stage?: string;
  amount?: string;
};

type ActivityStore = {
  entries: TimelineEntry[];
  addEntry: (entry: TimelineEntry) => void;
  getByAdvisor: (advisorId: string) => TimelineEntry[];
  getByFirm: (firmId: string) => TimelineEntry[];
  primaryContacts: Record<string, string>;
  setPrimaryContact: (firmId: string, advisorId: string) => void;
  isPrimary: (firmId: string, advisorId: string) => boolean;
  tasks: FollowUpTask[];
  addTask: (task: FollowUpTask) => void;
  toggleTask: (taskId: string) => void;
  quickLogOpen: boolean;
  setQuickLogOpen: (open: boolean) => void;
  teamFeed: TeamFeedEvent[];
  addFeedEvent: (event: TeamFeedEvent) => void;
};

const ActivityContext = createContext<ActivityStore | null>(null);

export function useActivity() {
  const ctx = useContext(ActivityContext);
  if (!ctx) throw new Error("useActivity must be used within ActivityProvider");
  return ctx;
}

import { advisors } from "@/data/mockData";

function buildInitialEntries(): TimelineEntry[] {
  const entries: TimelineEntry[] = [];
  for (const adv of advisors) {
    for (const t of adv.timeline) {
      entries.push({
        ...t,
        advisorId: adv.id,
        advisorName: adv.name,
        firmId: adv.firmId,
      });
    }
  }
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

const initialPrimaries: Record<string, string> = {
  f1: "a1",
  f2: "a3",
  f8: "a6",
};

const initialTasks: FollowUpTask[] = [
  { id: "t1", advisorId: "a1", advisorName: "William Harrington III", firmName: "Harrington Wealth Partners", note: "Follow up on RE Fund IV $8M commitment discussion", dueDate: "2026-03-07", done: false, createdAt: "2026-03-01" },
  { id: "t2", advisorId: "a3", advisorName: "Rebecca Torres", firmName: "Pacific Coast Advisors", note: "Send updated RE Fund IV performance deck", dueDate: "2026-03-06", done: false, createdAt: "2026-02-28" },
  { id: "t3", advisorId: "a6", advisorName: "Lisa Nguyen", firmName: "Pinnacle Family Advisors", note: "Prepare subscription docs for $15M soft circle", dueDate: "2026-03-10", done: false, createdAt: "2026-03-04" },
];

const initialFeed: TeamFeedEvent[] = [
  { id: "fe1", type: "deal_moved", user: "Michael T.", description: "Moved Pinnacle Family Advisors to Soft Circle", firmName: "Pinnacle Family Advisors", timestamp: "2026-03-04T16:30:00", stage: "Soft Circle", amount: "$15M" },
  { id: "fe2", type: "package_sent", user: "Sarah K.", description: "Sent collateral package to William Harrington III", firmName: "Harrington Wealth Partners", timestamp: "2026-03-04T14:15:00" },
  { id: "fe3", type: "deal_moved", user: "Sarah K.", description: "Moved Harrington Wealth Partners to Soft Circle", firmName: "Harrington Wealth Partners", timestamp: "2026-03-03T11:00:00", stage: "Soft Circle", amount: "$8M" },
  { id: "fe4", type: "package_sent", user: "Michael T.", description: "Sent RE Fund IV deck to Rebecca Torres", firmName: "Pacific Coast Advisors", timestamp: "2026-03-03T09:45:00" },
  { id: "fe5", type: "deal_moved", user: "Michael T.", description: "Moved Evergreen Wealth Mgmt to DD / Data Room", firmName: "Evergreen Wealth Mgmt", timestamp: "2026-03-02T15:20:00", stage: "DD / Data Room", amount: "$5M" },
  { id: "fe6", type: "note_logged", user: "Sarah K.", description: "Logged call notes for David Chen", firmName: "Summit Financial Group", timestamp: "2026-03-02T10:30:00" },
  { id: "fe7", type: "package_sent", user: "Sarah K.", description: "Sent Credit Fund II materials to Blue Harbor Wealth", firmName: "Blue Harbor Wealth", timestamp: "2026-03-01T16:00:00" },
  { id: "fe8", type: "deal_moved", user: "Michael T.", description: "Moved Elizabeth Chen to Legal/Funding", firmName: "Harrington Wealth Partners", timestamp: "2026-03-01T13:00:00", stage: "Legal/Funding", amount: "$4M" },
];

export function ActivityProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<TimelineEntry[]>(buildInitialEntries);
  const [primaryContacts, setPrimaryContacts] = useState<Record<string, string>>(initialPrimaries);
  const [tasks, setTasks] = useState<FollowUpTask[]>(initialTasks);
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [teamFeed, setTeamFeed] = useState<TeamFeedEvent[]>(initialFeed);

  const addEntry = useCallback((entry: TimelineEntry) => {
    setEntries(prev => [entry, ...prev]);
  }, []);

  const getByAdvisor = useCallback((advisorId: string) => {
    return entries.filter(e => e.advisorId === advisorId);
  }, [entries]);

  const getByFirm = useCallback((firmId: string) => {
    return entries.filter(e => e.firmId === firmId);
  }, [entries]);

  const setPrimaryContact = useCallback((firmId: string, advisorId: string) => {
    setPrimaryContacts(prev => ({ ...prev, [firmId]: advisorId }));
  }, []);

  const isPrimary = useCallback((firmId: string, advisorId: string) => {
    return primaryContacts[firmId] === advisorId;
  }, [primaryContacts]);

  const addTask = useCallback((task: FollowUpTask) => {
    setTasks(prev => [task, ...prev]);
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, done: !t.done } : t));
  }, []);

  const addFeedEvent = useCallback((event: TeamFeedEvent) => {
    setTeamFeed(prev => [event, ...prev]);
  }, []);

  return (
    <ActivityContext.Provider value={{
      entries, addEntry, getByAdvisor, getByFirm,
      primaryContacts, setPrimaryContact, isPrimary,
      tasks, addTask, toggleTask,
      quickLogOpen, setQuickLogOpen,
      teamFeed, addFeedEvent,
    }}>
      {children}
    </ActivityContext.Provider>
  );
}

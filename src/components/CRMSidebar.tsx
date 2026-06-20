import { useState } from "react";
import { InspirationVideo } from "@/components/InspirationVideo";
import {
  LayoutDashboard, Building2, Users, UserCog, Kanban, Target, Crosshair, Settings, Zap,
  PieChart, ClipboardList, Shield, BookOpen, RefreshCw, UserCheck,
  Globe, LogOut, Mail, Briefcase, Terminal, Send, FileEdit, Landmark, Handshake, Wrench, Layers, Sparkles, Bot, Users2,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { useActivity } from "@/contexts/ActivityContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";
import { SignalLogoFull, SignalIcon } from "@/components/SignalLogoComplete";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";

/* ── Nav definitions ── */

const originateCoreItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "My Tasks", url: "/tasks", icon: ClipboardList },
  { title: "Pipeline", url: "/pipeline", icon: Kanban },
  { title: "Communications", url: "/communications", icon: Send },
];

const manageCoreItems = [
  { title: "Communications", url: "/communications", icon: Send },
];

const prospectNavItems = [
  { title: "Firms", url: "/firms", icon: Building2 },
  { title: "Wealth Advisors", url: "/advisors", icon: Users },
  { title: "Prospect Advisors", url: "/prospect-advisors", icon: UserCheck },
  { title: "Family Offices", url: "/family-offices", icon: Landmark },
  { title: "Sequences", url: "/sequences", icon: Zap },
  { title: "Intel", url: "/intel", icon: Target },
  { title: "Lead Lifecycle", url: "/lead-lifecycle", icon: Layers },
  { title: "Comm Approvals", url: "/communication-approvals", icon: Sparkles },
  { title: "Agent Status", url: "/agent-status", icon: Bot },
  { title: "Agent Workforce", url: "/agent-workforce", icon: Users2 },
];

const clientNavItems = [
  { title: "Client Firms", url: "/client-firms", icon: Building2 },
  { title: "Client Advisors", url: "/client-advisors", icon: UserCheck },
  { title: "Investors", url: "/investors", icon: Users },
  { title: "Friends of Firm", url: "/fund-contacts", icon: Handshake },
  { title: "Service Providers", url: "/service-providers", icon: Wrench },
];

const clientInsightsItems = [
  { title: "Geo Map", url: "/geo", icon: Globe },
  { title: "Email Tracker", url: "/email-tracker", icon: Mail },
];

const commsCoreItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Communications", url: "/communications", icon: Send },
];

const commsOutreachItems = [
  { title: "Marketing Collateral", url: "/collateral", icon: FileEdit },
  { title: "Collateral Creator", url: "/collateral-creator", icon: FileEdit },
  { title: "Email Tracker", url: "/email-tracker", icon: Mail },
  { title: "Sequences", url: "/sequences", icon: Zap },
];

const commsAdminItems = [
  { title: "User Management", url: "/team", icon: UserCog },
  { title: "Compliance", url: "/compliance", icon: Shield },
  { title: "Compliance Manual", url: "/compliance-manual", icon: BookOpen },
  { title: "HubSpot Sync", url: "/hubspot-sync-prep", icon: RefreshCw },
  { title: "Overview", url: "/overview", icon: PieChart },
  { title: "Settings", url: "/settings", icon: Settings },
];

type NavGroup = { label: string; items: typeof originateCoreItems };

const originateGroups: NavGroup[] = [
  { label: "Core", items: originateCoreItems },
  { label: "Prospecting", items: prospectNavItems },
];
const manageGroups: NavGroup[] = [
  { label: "Relationships", items: clientNavItems },
  { label: "Insights", items: clientInsightsItems },
  { label: "Core", items: manageCoreItems },
];
const communicateGroups: NavGroup[] = [
  { label: "Core", items: commsCoreItems },
  { label: "Outreach", items: commsOutreachItems },
  { label: "Administration", items: commsAdminItems },
];

/* ── Component ── */

export function CRMSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const { setQuickLogOpen } = useActivity();
  const { data: currentProfile } = useCurrentProfile();
  const isAdminUser = currentProfile?.role === "admin" || currentProfile?.role === "superuser";
  const [mode, setModeState] = useState<"prospects" | "clients" | "admin">(() => {
    const saved = localStorage.getItem("sidebar-mode");
    if (saved === "prospects" || saved === "clients" || saved === "admin") return saved;
    return "prospects";
  });
  const setMode = (m: "prospects" | "clients" | "admin") => {
    localStorage.setItem("sidebar-mode", m);
    setModeState(m);
    if (m === "clients") navigate("/client-firms");
    else if (m === "prospects") navigate("/dashboard");
    else if (m === "admin") navigate("/dashboard");
  };

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const effectiveMode = mode;
  const currentGroups = effectiveMode === "prospects" ? originateGroups : effectiveMode === "clients" ? manageGroups : communicateGroups;

  const modeConfig = {
    prospects: { icon: Crosshair, label: "Signl", toggle: "Originate", abbr: "O" },
    clients: { icon: Briefcase, label: "Signl", toggle: "Manage", abbr: "M" },
    admin: { icon: Terminal, label: "Signl", toggle: "Communicate", abbr: "C" },
  };

  const cfg = modeConfig[effectiveMode];
  const ModeIcon = cfg.icon;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out");
    navigate("/");
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent className="pt-3">
        {/* Brand mark */}
        <div className="px-3 mb-5 flex justify-center">
          {collapsed ? (
            <SignalIcon size={36} className="text-muted-foreground" />
          ) : (
            <SignalLogoFull scale={0.45} />
          )}
        </div>

        {/* Mode Toggle */}
        <div className="px-2.5 mb-2">
          <div className={`flex rounded bg-sidebar-accent/60 p-0.5 ${collapsed ? "flex-col" : ""}`}>
            {(["prospects", "clients", "admin"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 text-[9px] font-semibold uppercase tracking-wider py-1 rounded transition-colors ${
                  effectiveMode === m
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:text-sidebar-accent-foreground"
                } ${collapsed ? "px-0.5" : "px-1.5"}`}
              >
                {collapsed ? modeConfig[m].abbr : modeConfig[m].toggle}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Log */}
        {effectiveMode !== "admin" && (
          <div className="px-2.5 mb-2">
            <button
              onClick={() => setQuickLogOpen(true)}
              className={`w-full flex items-center gap-1.5 rounded bg-sidebar-primary/15 text-sidebar-primary border border-sidebar-primary/20 font-medium transition-all hover:bg-sidebar-primary/25 ${
                collapsed ? "justify-center p-1.5" : "px-2.5 py-1.5 text-[11px]"
              }`}
            >
              <Zap className="h-3 w-3 shrink-0" />
              {!collapsed && <span>Quick Log</span>}
            </button>
          </div>
        )}

        {currentGroups.map((group) => (
          <SidebarGroup key={group.label} className="py-0.5">
            <SidebarGroupLabel className="text-sidebar-muted text-[9px] uppercase tracking-[0.18em] font-medium px-2.5">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = isActive(item.url);
                  return (
                    <SidebarMenuItem key={item.title + item.url}>
                      <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                        <NavLink
                          to={item.url}
                          end={item.url === "/"}
                          className="hover:bg-sidebar-accent/50 text-[12px] py-1 text-sidebar-foreground flex items-center gap-2"
                          activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                        >
                          {!collapsed ? (
                            <>
                              <span
                                className={`h-1.5 w-1.5 rounded-full shrink-0 transition-colors ${
                                  active ? "bg-sidebar-primary" : "bg-sidebar-muted/50"
                                }`}
                              />
                              <span>{item.title}</span>
                            </>
                          ) : (
                            <item.icon className="h-3.5 w-3.5" />
                          )}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}

              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        {/* Vibes */}
        {!collapsed && (
          <div className="px-2.5 mt-3">
            <div className="text-[9px] uppercase tracking-[0.18em] text-sidebar-muted font-semibold mb-1.5 px-1">
              Vibes
            </div>
            <div className="rounded border border-sidebar-border/60 bg-sidebar-accent/30 p-1.5 h-[110px]">
              <InspirationVideo />
            </div>
          </div>
        )}
      </SidebarContent>

      <SidebarFooter className="pb-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings">
              <NavLink
                to="/settings"
                className="hover:bg-sidebar-accent/50 text-[12px] text-sidebar-foreground"
                activeClassName="bg-sidebar-accent text-sidebar-accent-foreground"
              >
                {!collapsed ? <span>Settings</span> : <Settings className="h-3.5 w-3.5" />}
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Log out" onClick={handleLogout} className="text-sidebar-foreground hover:bg-sidebar-accent/50">
              {!collapsed ? <span className="text-[12px]">Log out</span> : <LogOut className="h-3.5 w-3.5" />}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
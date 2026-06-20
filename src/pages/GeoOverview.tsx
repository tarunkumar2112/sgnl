import { useMemo } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Users, UserCheck, Landmark, MapPin, TrendingUp, Wrench, Heart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { useSidebarMode } from "@/hooks/useSidebarMode";
import { USMap } from "@/components/USMap";

// State name → abbreviation mapping
const stateNameToAbbr: Record<string, string> = {
  ALABAMA: "AL", ALASKA: "AK", ARIZONA: "AZ", ARKANSAS: "AR", CALIFORNIA: "CA",
  COLORADO: "CO", CONNECTICUT: "CT", DELAWARE: "DE", FLORIDA: "FL", GEORGIA: "GA",
  HAWAII: "HI", IDAHO: "ID", ILLINOIS: "IL", INDIANA: "IN", IOWA: "IA",
  KANSAS: "KS", KENTUCKY: "KY", LOUISIANA: "LA", MAINE: "ME", MARYLAND: "MD",
  MASSACHUSETTS: "MA", MICHIGAN: "MI", MINNESOTA: "MN", MISSISSIPPI: "MS", MISSOURI: "MO",
  MONTANA: "MT", NEBRASKA: "NE", NEVADA: "NV", "NEW HAMPSHIRE": "NH", "NEW JERSEY": "NJ",
  "NEW MEXICO": "NM", "NEW YORK": "NY", "NORTH CAROLINA": "NC", "NORTH DAKOTA": "ND",
  OHIO: "OH", OKLAHOMA: "OK", OREGON: "OR", PENNSYLVANIA: "PA", "RHODE ISLAND": "RI",
  "SOUTH CAROLINA": "SC", "SOUTH DAKOTA": "SD", TENNESSEE: "TN", TEXAS: "TX", UTAH: "UT",
  VERMONT: "VT", VIRGINIA: "VA", WASHINGTON: "WA", "WEST VIRGINIA": "WV", WISCONSIN: "WI",
  WYOMING: "WY", "DISTRICT OF COLUMBIA": "DC",
};

function normalizeState(raw: string): string {
  const upper = raw.toUpperCase().trim();
  if (!upper) return "";
  // Already a 2-letter abbreviation in regionMap
  if (upper.length === 2 && regionMap[upper]) return upper;
  // Full state name
  if (stateNameToAbbr[upper]) return stateNameToAbbr[upper];
  // Try if it's a known abbreviation anyway
  if (regionMap[upper]) return upper;
  return upper;
}

// US regions mapping
const regionMap: Record<string, string> = {
  CT: "Northeast", ME: "Northeast", MA: "Northeast", NH: "Northeast", RI: "Northeast", VT: "Northeast",
  NJ: "Northeast", NY: "Northeast", PA: "Northeast",
  IL: "Midwest", IN: "Midwest", MI: "Midwest", OH: "Midwest", WI: "Midwest",
  IA: "Midwest", KS: "Midwest", MN: "Midwest", MO: "Midwest", NE: "Midwest", ND: "Midwest", SD: "Midwest",
  DE: "South", FL: "South", GA: "South", MD: "South", NC: "South", SC: "South", VA: "South", DC: "South", WV: "South",
  AL: "South", KY: "South", MS: "South", TN: "South", AR: "South", LA: "South", OK: "South", TX: "South",
  AZ: "West", CO: "West", ID: "West", MT: "West", NV: "West", NM: "West", UT: "West", WY: "West",
  AK: "West", CA: "West", HI: "West", OR: "West", WA: "West",
};

type StateData = {
  state: string;
  region: string;
  firms: number;
  wealthAdvisors: number;
  prospectAdvisors: number;
  familyOffices: number;
  serviceProviders: number;
  friendsOfFirm: number;
  total: number;
};

const GeoOverview = () => {
  const mode = useSidebarMode();
  const isClientMode = mode === "clients";

  // Get client firm IDs (firms with investors)
  const { data: clientFirmIds = [] } = useQuery({
    queryKey: ["client-firm-ids-geo"],
    enabled: isClientMode,
    queryFn: async () => {
      const { data } = await supabase
        .from("investors")
        .select("firm_id")
        .not("firm_id", "is", null);
      return [...new Set((data || []).map(d => d.firm_id).filter(Boolean))];
    },
  });

  const { data: firms = [], isLoading: loadingFirms } = useQuery({
    queryKey: ["geo-firms", isClientMode, clientFirmIds],
    queryFn: async () => {
      let query = supabase.from("firms").select("id, state");
      if (isClientMode && clientFirmIds.length > 0) {
        query = query.in("id", clientFirmIds as string[]);
      } else if (isClientMode) {
        return [];
      }
      const { data } = await query;
      return data || [];
    },
  });

  // All contact categories come from profiles table
  const { data: contactProfiles = [], isLoading: loadingProfiles } = useQuery({
    queryKey: ["geo-profiles", isClientMode, clientFirmIds],
    queryFn: async () => {
      const types = isClientMode
        ? ["wealth_advisor", "ria_advisor"] as const
        : ["wealth_advisor", "ria_advisor", "prospect_advisor", "family_office", "service_provider", "friend_of_firm"] as const;
      const all: { state: string; contact_type: string }[] = [];
      let from = 0;
      const PAGE = 1000;
      while (true) {
        let query = supabase
          .from("profiles")
          .select("state, contact_type, firm_id")
          .in("contact_type", types)
          .range(from, from + PAGE - 1);
        if (isClientMode && clientFirmIds.length > 0) {
          query = query.in("firm_id", clientFirmIds as string[]);
        } else if (isClientMode) {
          return [];
        }
        const { data } = await query;
        if (!data || data.length === 0) break;
        all.push(...data);
        if (data.length < PAGE) break;
        from += PAGE;
      }
      return all;
    },
  });

  const isLoading = loadingFirms || loadingProfiles;

  // Derive categories from profiles
  const wealthAdvisors = contactProfiles.filter(p => p.contact_type === "wealth_advisor" || p.contact_type === "ria_advisor");
  const prospectAdvisors = contactProfiles.filter(p => p.contact_type === "prospect_advisor");
  const familyOffices = contactProfiles.filter(p => p.contact_type === "family_office");
  const serviceProviders = contactProfiles.filter(p => p.contact_type === "service_provider");
  const friendsOfFirm = contactProfiles.filter(p => p.contact_type === "friend_of_firm");

  const { stateData, regionData, totals } = useMemo(() => {
    const stateMap = new Map<string, { firms: number; wealthAdvisors: number; prospectAdvisors: number; familyOffices: number; serviceProviders: number; friendsOfFirm: number }>();

    const ensure = (s: string) => {
      if (!s) return;
      const key = normalizeState(s);
      if (!key) return;
      if (!stateMap.has(key)) stateMap.set(key, { firms: 0, wealthAdvisors: 0, prospectAdvisors: 0, familyOffices: 0, serviceProviders: 0, friendsOfFirm: 0 });
      return key;
    };

    firms.forEach(f => { const k = ensure(f.state); if (k) stateMap.get(k)!.firms++; });
    wealthAdvisors.forEach(a => { const k = ensure(a.state); if (k) stateMap.get(k)!.wealthAdvisors++; });
    prospectAdvisors.forEach(a => { const k = ensure(a.state); if (k) stateMap.get(k)!.prospectAdvisors++; });
    familyOffices.forEach(fo => { const k = ensure(fo.state); if (k) stateMap.get(k)!.familyOffices++; });
    serviceProviders.forEach(sp => { const k = ensure(sp.state); if (k) stateMap.get(k)!.serviceProviders++; });
    friendsOfFirm.forEach(ff => { const k = ensure(ff.state); if (k) stateMap.get(k)!.friendsOfFirm++; });

    const stateData: StateData[] = Array.from(stateMap.entries())
      .map(([state, counts]) => ({
        state,
        region: regionMap[state] || "Other",
        ...counts,
        total: counts.firms + counts.wealthAdvisors + counts.prospectAdvisors + counts.familyOffices + counts.serviceProviders + counts.friendsOfFirm,
      }))
      .sort((a, b) => b.total - a.total);

    const regionAgg = new Map<string, { firms: number; wealthAdvisors: number; prospectAdvisors: number; familyOffices: number; serviceProviders: number; friendsOfFirm: number; total: number; states: number }>();
    stateData.forEach(s => {
      const r = s.region;
      if (!regionAgg.has(r)) regionAgg.set(r, { firms: 0, wealthAdvisors: 0, prospectAdvisors: 0, familyOffices: 0, serviceProviders: 0, friendsOfFirm: 0, total: 0, states: 0 });
      const agg = regionAgg.get(r)!;
      agg.firms += s.firms;
      agg.wealthAdvisors += s.wealthAdvisors;
      agg.prospectAdvisors += s.prospectAdvisors;
      agg.familyOffices += s.familyOffices;
      agg.serviceProviders += s.serviceProviders;
      agg.friendsOfFirm += s.friendsOfFirm;
      agg.total += s.total;
      agg.states++;
    });

    const regionData = Array.from(regionAgg.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.total - a.total);

    const totals = {
      firms: firms.length,
      wealthAdvisors: wealthAdvisors.length,
      prospectAdvisors: prospectAdvisors.length,
      familyOffices: familyOffices.length,
      serviceProviders: serviceProviders.length,
      friendsOfFirm: friendsOfFirm.length,
      states: stateMap.size,
    };

    return { stateData, regionData, totals };
  }, [firms, contactProfiles, wealthAdvisors, prospectAdvisors, familyOffices, serviceProviders, friendsOfFirm]);

  const maxTotal = stateData.length > 0 ? stateData[0].total : 1;

  const regionColors: Record<string, { bg: string; border: string }> = {
    "Northeast": { bg: "bg-primary/10", border: "border-primary/20" },
    "South": { bg: "bg-success/10", border: "border-success/20" },
    "Midwest": { bg: "bg-warning/10", border: "border-warning/20" },
    "West": { bg: "bg-funded/10", border: "border-funded/20" },
    "Other": { bg: "bg-secondary", border: "border-border" },
  };

  return (
    <CRMLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-lg font-bold tracking-tight">
            {isClientMode ? "Client Geographic Overview" : "Geographic Overview"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {isClientMode ? "Client firms and advisors by state and region" : "Contacts and firms by state and region"}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { label: "Firms", value: totals.firms, icon: Building2, color: "text-primary", bgColor: "bg-primary/10" },
            { label: "Wealth Advisors", value: totals.wealthAdvisors, icon: Users, color: "text-primary", bgColor: "bg-primary/10" },
            { label: "Prospects", value: totals.prospectAdvisors, icon: UserCheck, color: "text-success", bgColor: "bg-success/10" },
            { label: "Family Offices", value: totals.familyOffices, icon: Landmark, color: "text-warning", bgColor: "bg-warning/10" },
            { label: "Friends of Firm", value: totals.friendsOfFirm, icon: Heart, color: "text-destructive", bgColor: "bg-destructive/10" },
            { label: "Svc Providers", value: totals.serviceProviders, icon: Wrench, color: "text-muted-foreground", bgColor: "bg-secondary" },
            { label: "States", value: totals.states, icon: MapPin, color: "text-muted-foreground", bgColor: "bg-secondary" },
          ].map((card, i) => (
            <Card key={card.label} className="shadow-none border bg-card transition-all duration-300 hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-0.5 opacity-0 animate-fade-up" style={{ animationDelay: `${i * 80}ms`, animationFillMode: "forwards" }}>
              <CardContent className="p-4">
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`p-1 rounded-md ${card.bgColor}`}>
                        <card.icon className={`h-3.5 w-3.5 ${card.color}`} />
                      </div>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">{card.label}</span>
                    </div>
                    <p className="text-xl font-bold font-display">{card.value}</p>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Interactive US Map — Client Mode */}
        {isClientMode && (
          <Card className="shadow-none border opacity-0 animate-fade-up" style={{ animationDelay: "250ms", animationFillMode: "forwards" }}>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <div className="p-1 rounded-md bg-primary/10">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                Client Distribution Map
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {isLoading ? (
                <Skeleton className="h-[400px] w-full rounded-lg" />
              ) : (
                <USMap stateData={stateData} maxTotal={maxTotal} />
              )}
            </CardContent>
          </Card>
        )}

        {/* Regional Breakdown */}
        <Card className="shadow-none border opacity-0 animate-fade-up" style={{ animationDelay: "300ms", animationFillMode: "forwards" }}>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <div className="p-1 rounded-md bg-primary/10">
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              Regional Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : regionData.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">No geographic data yet — add contacts or firms to see the breakdown.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {regionData.map((r, i) => {
                  const rc = regionColors[r.name] || regionColors["Other"];
                  return (
                    <div key={r.name} className={`p-3 rounded-lg border ${rc.border} ${rc.bg} transition-all duration-300 hover:shadow-[var(--shadow-glow)] hover:-translate-y-0.5 opacity-0 animate-slide-up-fade`} style={{ animationDelay: `${400 + i * 100}ms`, animationFillMode: "forwards" }}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold">{r.name}</span>
                        <Badge variant="secondary" className="text-[10px] font-display font-bold">{r.total}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
                        <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />Firms</span><span className="font-semibold">{r.firms}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-primary/60 inline-block" />Advisors</span><span className="font-semibold">{r.wealthAdvisors}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-success inline-block" />Prospects</span><span className="font-semibold">{r.prospectAdvisors}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-warning inline-block" />Family Offices</span><span className="font-semibold">{r.familyOffices}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-destructive/60 inline-block" />Friends</span><span className="font-semibold">{r.friendsOfFirm}</span></div>
                      </div>
                      {(r.serviceProviders > 0) && (
                        <div className="text-[10px] mt-1 flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 inline-block" />Svc Providers</span><span className="font-semibold">{r.serviceProviders}</span></div>
                      )}
                      <p className="text-[10px] text-muted-foreground mt-1.5">{r.states} state{r.states !== 1 ? "s" : ""}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* State Grid — Colored stacked bars */}
        <Card className="shadow-none border opacity-0 animate-fade-up" style={{ animationDelay: "600ms", animationFillMode: "forwards" }}>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <div className="p-1 rounded-md bg-primary/10">
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              By State
              <div className="ml-auto flex items-center gap-3 text-[9px] text-muted-foreground">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-primary inline-block" />Firms</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-primary/50 inline-block" />Advisors</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-success inline-block" />Prospects</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-warning inline-block" />Family Offices</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-destructive/60 inline-block" />Friends</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-muted-foreground/50 inline-block" />Svc Providers</span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
              </div>
            ) : stateData.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">No state data available yet.</p>
            ) : (
              <div className="space-y-1">
                {stateData.map(s => {
                  const barMax = Math.max((s.total / maxTotal) * 100, 6);
                  const firmsPct = s.total > 0 ? (s.firms / s.total) * barMax : 0;
                  const waPct = s.total > 0 ? (s.wealthAdvisors / s.total) * barMax : 0;
                  const paPct = s.total > 0 ? (s.prospectAdvisors / s.total) * barMax : 0;
                  const foPct = s.total > 0 ? (s.familyOffices / s.total) * barMax : 0;
                  const ffPct = s.total > 0 ? (s.friendsOfFirm / s.total) * barMax : 0;
                  const spPct = s.total > 0 ? (s.serviceProviders / s.total) * barMax : 0;

                  return (
                    <div key={s.state} className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/30 transition-all duration-200 group">
                      <div className="w-8 text-xs font-bold font-display text-foreground">{s.state}</div>
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 min-w-[60px] justify-center">{s.region}</Badge>
                      <div className="flex-1">
                        <div className="h-5 rounded-full bg-secondary/40 overflow-hidden flex">
                          {s.firms > 0 && <div className="h-full bg-primary transition-all duration-700" style={{ width: `${firmsPct}%` }} />}
                          {s.wealthAdvisors > 0 && <div className="h-full bg-primary/50 transition-all duration-700" style={{ width: `${waPct}%` }} />}
                          {s.prospectAdvisors > 0 && <div className="h-full bg-success transition-all duration-700" style={{ width: `${paPct}%` }} />}
                          {s.familyOffices > 0 && <div className="h-full bg-warning transition-all duration-700" style={{ width: `${foPct}%` }} />}
                          {s.friendsOfFirm > 0 && <div className="h-full bg-destructive/50 transition-all duration-700" style={{ width: `${ffPct}%` }} />}
                          {s.serviceProviders > 0 && <div className="h-full bg-muted-foreground/40 transition-all duration-700" style={{ width: `${spPct}%` }} />}
                        </div>
                      </div>
                      <span className="text-xs font-bold font-display w-8 text-right">{s.total}</span>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground shrink-0 min-w-[240px]">
                        {s.firms > 0 && <span className="flex items-center gap-0.5"><Building2 className="h-2.5 w-2.5 text-primary" />{s.firms}</span>}
                        {s.wealthAdvisors > 0 && <span className="flex items-center gap-0.5"><Users className="h-2.5 w-2.5 text-primary/60" />{s.wealthAdvisors}</span>}
                        {s.prospectAdvisors > 0 && <span className="flex items-center gap-0.5"><UserCheck className="h-2.5 w-2.5 text-success" />{s.prospectAdvisors}</span>}
                        {s.familyOffices > 0 && <span className="flex items-center gap-0.5"><Landmark className="h-2.5 w-2.5 text-warning" />{s.familyOffices}</span>}
                        {s.friendsOfFirm > 0 && <span className="flex items-center gap-0.5"><Heart className="h-2.5 w-2.5 text-destructive/60" />{s.friendsOfFirm}</span>}
                        {s.serviceProviders > 0 && <span className="flex items-center gap-0.5"><Wrench className="h-2.5 w-2.5 text-muted-foreground" />{s.serviceProviders}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </CRMLayout>
  );
};

export default GeoOverview;

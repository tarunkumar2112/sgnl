import { useState, useRef, useMemo } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Upload, Linkedin, Search, Building2, Users, CheckCircle2, AlertCircle,
  ArrowRight, ExternalLink, Sparkles, X, UserCheck
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type LinkedInConnection = {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  company: string;
  position: string;
  connectedOn: string;
};

type MatchResult = {
  connection: LinkedInConnection;
  matchType: "firm" | "advisor" | "executive";
  matchedEntity: string;
  matchedId: string;
  confidence: "exact" | "fuzzy";
  detail: string;
};

/** Parse CSV line respecting quoted commas */
function parseLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function fuzzyMatch(a: string, b: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return false;
  return na.includes(nb) || nb.includes(na);
}

const LinkedInMatcher = () => {
  const [connections, setConnections] = useState<LinkedInConnection[]>([]);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [unmatched, setUnmatched] = useState<LinkedInConnection[]>([]);
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Fetch CRM data
  const { data: firms = [] } = useQuery({
    queryKey: ["li-match-firms"],
    queryFn: async () => {
      const { data } = await supabase.from("firms").select("id, name, website").order("name");
      return data || [];
    },
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ["li-match-advisors"],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, email, firm_id, linkedin_url, firms:firm_id(name)")
        .eq("contact_type", "wealth_advisor");
      return (data || []) as any[];
    },
  });

  const { data: executives = [] } = useQuery({
    queryKey: ["li-match-executives"],
    queryFn: async () => {
      const { data } = await supabase
        .from("firm_executives")
        .select("id, full_name, email, firm_id, linkedin_url, firms:firm_id(name)");
      return (data || []) as any[];
    },
  });

  const handleFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split(/\r?\n/).filter(l => l.trim());
      if (lines.length < 2) {
        toast({ title: "Invalid CSV", description: "No data rows found.", variant: "destructive" });
        return;
      }

      const headers = parseLine(lines[0]).map(h => h.toLowerCase().replace(/[^a-z ]/g, "").trim());
      const firstIdx = headers.findIndex(h => h.includes("first name") || h === "firstname");
      const lastIdx = headers.findIndex(h => h.includes("last name") || h === "lastname");
      const emailIdx = headers.findIndex(h => h.includes("email"));
      const companyIdx = headers.findIndex(h => h.includes("company") || h.includes("organization"));
      const posIdx = headers.findIndex(h => h.includes("position") || h.includes("title"));
      const dateIdx = headers.findIndex(h => h.includes("connected"));

      const parsed: LinkedInConnection[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = parseLine(lines[i]);
        const first = firstIdx >= 0 ? cols[firstIdx] || "" : "";
        const last = lastIdx >= 0 ? cols[lastIdx] || "" : "";
        if (!first && !last) continue;
        parsed.push({
          firstName: first,
          lastName: last,
          fullName: `${first} ${last}`.trim(),
          email: emailIdx >= 0 ? cols[emailIdx] || "" : "",
          company: companyIdx >= 0 ? cols[companyIdx] || "" : "",
          position: posIdx >= 0 ? cols[posIdx] || "" : "",
          connectedOn: dateIdx >= 0 ? cols[dateIdx] || "" : "",
        });
      }

      setConnections(parsed);
      // Persist to localStorage so other pages (Opportunities) can read it
      localStorage.setItem("linkedin_connections", JSON.stringify(parsed));
      runMatching(parsed);
      setLoaded(true);
      toast({ title: `Imported ${parsed.length} connections`, description: "Running cross-reference matching…" });
    };
    reader.readAsText(f);
  };

  const runMatching = (conns: LinkedInConnection[]) => {
    const results: MatchResult[] = [];
    const unmatchedList: LinkedInConnection[] = [];

    for (const conn of conns) {
      let matched = false;

      // 1. Exact email match against advisors
      if (conn.email) {
        const emailLower = conn.email.toLowerCase();
        const advisor = advisors.find((a: any) => a.email?.toLowerCase() === emailLower);
        if (advisor) {
          results.push({
            connection: conn,
            matchType: "advisor",
            matchedEntity: advisor.full_name,
            matchedId: advisor.id,
            confidence: "exact",
            detail: `Email match → Advisor at ${advisor.firms?.name || "Unknown firm"}`,
          });
          matched = true;
          continue;
        }
        const exec = executives.find((ex: any) => ex.email?.toLowerCase() === emailLower);
        if (exec) {
          results.push({
            connection: conn,
            matchType: "executive",
            matchedEntity: exec.full_name,
            matchedId: exec.id,
            confidence: "exact",
            detail: `Email match → Executive at ${exec.firms?.name || "Unknown firm"}`,
          });
          matched = true;
          continue;
        }
      }

      // 2. Name match against advisors
      const nameAdvisor = advisors.find((a: any) =>
        normalize(a.full_name) === normalize(conn.fullName)
      );
      if (nameAdvisor) {
        results.push({
          connection: conn,
          matchType: "advisor",
          matchedEntity: nameAdvisor.full_name,
          matchedId: nameAdvisor.id,
          confidence: "exact",
          detail: `Name match → Advisor at ${nameAdvisor.firms?.name || "Unknown firm"}`,
        });
        matched = true;
        continue;
      }

      // 3. Name match against executives
      const nameExec = executives.find((ex: any) =>
        normalize(ex.full_name) === normalize(conn.fullName)
      );
      if (nameExec) {
        results.push({
          connection: conn,
          matchType: "executive",
          matchedEntity: nameExec.full_name,
          matchedId: nameExec.id,
          confidence: "exact",
          detail: `Name match → Executive at ${nameExec.firms?.name || "Unknown firm"}`,
        });
        matched = true;
        continue;
      }

      // 4. Company → Firm fuzzy match (warm intro path)
      if (conn.company) {
        const firmMatch = firms.find((f: any) => fuzzyMatch(f.name, conn.company));
        if (firmMatch) {
          results.push({
            connection: conn,
            matchType: "firm",
            matchedEntity: firmMatch.name,
            matchedId: firmMatch.id,
            confidence: "fuzzy",
            detail: `Works at "${conn.company}" → matches firm "${firmMatch.name}" — potential warm intro`,
          });
          matched = true;
          continue;
        }
      }

      if (!matched) unmatchedList.push(conn);
    }

    // Sort: exact first, then firm matches
    results.sort((a, b) => {
      if (a.confidence !== b.confidence) return a.confidence === "exact" ? -1 : 1;
      return a.matchType === "advisor" ? -1 : 1;
    });

    setMatches(results);
    setUnmatched(unmatchedList);
  };

  // Re-run matching when CRM data loads after CSV
  useMemo(() => {
    if (connections.length > 0 && (firms.length > 0 || advisors.length > 0 || executives.length > 0)) {
      runMatching(connections);
    }
  }, [firms.length, advisors.length, executives.length]);

  const filteredMatches = matches.filter(m =>
    !search ||
    m.connection.fullName.toLowerCase().includes(search.toLowerCase()) ||
    m.matchedEntity.toLowerCase().includes(search.toLowerCase()) ||
    m.connection.company.toLowerCase().includes(search.toLowerCase())
  );

  const filteredUnmatched = unmatched.filter(u =>
    !search ||
    u.fullName.toLowerCase().includes(search.toLowerCase()) ||
    u.company.toLowerCase().includes(search.toLowerCase())
  );

  const firmMatches = filteredMatches.filter(m => m.matchType === "firm");
  const directMatches = filteredMatches.filter(m => m.matchType !== "firm");

  const matchTypeIcon = (type: string) => {
    switch (type) {
      case "advisor": return <Users className="h-3.5 w-3.5 text-primary" />;
      case "executive": return <UserCheck className="h-3.5 w-3.5 text-accent-foreground" />;
      case "firm": return <Building2 className="h-3.5 w-3.5 text-warning" />;
      default: return null;
    }
  };

  return (
    <CRMLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display tracking-tight flex items-center gap-2">
              <Linkedin className="h-6 w-6 text-primary" />
              LinkedIn Connection Matcher
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Upload your LinkedIn connections CSV to find warm intro paths into target firms
            </p>
          </div>
        </div>

        {!loaded ? (
          <Card className="border-dashed border-2 border-border hover:border-primary/50 transition-colors cursor-pointer"
            onClick={() => fileRef.current?.click()}
          >
            <CardContent className="flex flex-col items-center gap-4 py-16">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Upload className="h-8 w-8 text-primary" />
              </div>
              <div className="text-center">
                <p className="font-medium text-sm">Upload LinkedIn Connections CSV</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                  Go to LinkedIn → Settings → Data Privacy → Get a copy of your data → Select "Connections" → Download CSV
                </p>
              </div>
              <Button variant="outline" size="sm" className="text-xs gap-1">
                <Upload className="h-3 w-3" /> Choose File
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card className="shadow-none border">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold">{connections.length}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Connections</p>
                </CardContent>
              </Card>
              <Card className="shadow-none border">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{directMatches.length}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Direct Matches</p>
                </CardContent>
              </Card>
              <Card className="shadow-none border">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-warning">{firmMatches.length}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Warm Intros</p>
                </CardContent>
              </Card>
              <Card className="shadow-none border">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-muted-foreground">{unmatched.length}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">No Match</p>
                </CardContent>
              </Card>
            </div>

            {/* Search + Re-upload */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search matches…"
                  className="pl-9 h-9 text-sm bg-card border"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm" className="h-9 text-xs gap-1"
                onClick={() => { setLoaded(false); setConnections([]); setMatches([]); setUnmatched([]); }}
              >
                <Upload className="h-3 w-3" /> New CSV
              </Button>
            </div>

            <Tabs defaultValue="warm-intros">
              <TabsList className="bg-secondary/50 h-8">
                <TabsTrigger value="warm-intros" className="text-xs h-6 px-3">
                  🤝 Warm Intros ({firmMatches.length})
                </TabsTrigger>
                <TabsTrigger value="direct" className="text-xs h-6 px-3">
                  ✅ Direct Matches ({directMatches.length})
                </TabsTrigger>
                <TabsTrigger value="unmatched" className="text-xs h-6 px-3">
                  No Match ({filteredUnmatched.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="warm-intros" className="mt-4 space-y-2">
                {firmMatches.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No warm intro paths found</p>
                ) : (
                  firmMatches.map((m, i) => (
                    <Card key={i} className="shadow-none border hover:bg-secondary/20 transition-colors">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-9 h-9 rounded-full bg-warning/15 flex items-center justify-center shrink-0">
                          <Building2 className="h-4 w-4 text-warning" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{m.connection.fullName}</p>
                            <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                            <p className="text-sm font-medium text-primary">{m.matchedEntity}</p>
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {m.connection.position}{m.connection.company ? ` at ${m.connection.company}` : ""}
                          </p>
                          <p className="text-[10px] text-warning mt-0.5">{m.detail}</p>
                        </div>
                        <Badge variant="secondary" className="text-[10px] shrink-0 bg-warning/10 text-warning border-warning/20">
                          Warm Intro
                        </Badge>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="direct" className="mt-4 space-y-2">
                {directMatches.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No direct matches found</p>
                ) : (
                  directMatches.map((m, i) => (
                    <Card key={i} className="shadow-none border hover:bg-secondary/20 transition-colors">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                          {matchTypeIcon(m.matchType)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{m.connection.fullName}</p>
                            <Badge variant="secondary" className="text-[9px]">
                              {m.confidence === "exact" ? "Exact" : "Fuzzy"}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {m.connection.position}{m.connection.company ? ` at ${m.connection.company}` : ""}
                          </p>
                          <p className="text-[10px] text-primary mt-0.5">{m.detail}</p>
                        </div>
                        <Badge variant="secondary" className="text-[10px] capitalize shrink-0">
                          {m.matchType}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="unmatched" className="mt-4">
                <Card className="shadow-none border">
                  <CardContent className="p-0">
                    <div className="overflow-auto max-h-[400px]">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b bg-secondary/50">
                            <th className="text-left py-2 px-4 font-medium text-muted-foreground">Name</th>
                            <th className="text-left py-2 px-4 font-medium text-muted-foreground hidden md:table-cell">Position</th>
                            <th className="text-left py-2 px-4 font-medium text-muted-foreground">Company</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUnmatched.slice(0, 100).map((u, i) => (
                            <tr key={i} className="border-b last:border-0">
                              <td className="py-2 px-4">{u.fullName}</td>
                              <td className="py-2 px-4 text-muted-foreground hidden md:table-cell">{u.position}</td>
                              <td className="py-2 px-4 text-muted-foreground">{u.company}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {filteredUnmatched.length > 100 && (
                      <p className="text-[10px] text-muted-foreground text-center py-2">
                        Showing 100 of {filteredUnmatched.length}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}

        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
      </div>
    </CRMLayout>
  );
};

export default LinkedInMatcher;

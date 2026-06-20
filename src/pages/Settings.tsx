import { useState } from "react";
import { CRMLayout } from "@/components/CRMLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Play, Check, Loader2, Plus, Trash2, Newspaper, Pin, Mail, ShieldCheck, ShieldAlert, RefreshCw, FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const SETTINGS_KEY = "inspiration_video_url";
const DEFAULT_URL = "https://www.youtube.com/watch?v=ZXsQAXx_ao0";

const NEWS_CATEGORIES = ["Conference", "Client Meeting", "Win", "Announcement", "General"];
const NEWS_ICONS = [
  { value: "Plane", label: "✈️ Travel" },
  { value: "Handshake", label: "🤝 Meeting" },
  { value: "Trophy", label: "🏆 Win" },
  { value: "Megaphone", label: "📢 Announcement" },
  { value: "MapPin", label: "📍 Location" },
  { value: "Calendar", label: "📅 Event" },
  { value: "Users", label: "👥 Team" },
  { value: "Building2", label: "🏢 Firm" },
  { value: "Newspaper", label: "📰 News" },
];
const NEWS_AUDIENCES = [
  { value: "all", label: "All Users" },
  { value: "tier_1", label: "Tier 1 Clients ($1B+)" },
  { value: "tier_2", label: "Tier 2 Clients" },
  { value: "tier_3", label: "Tier 3 Clients" },
  { value: "tier_4", label: "Tier 4 Clients" },
  { value: "open_invites", label: "Open for Invites (Events)" },
];

type NewsItem = { id: string; title: string; body: string; category: string; icon_key: string; pinned: boolean; audience: string; created_at: string };

const AUDIENCE_ALL = "all";

const Settings = () => {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const [newsTitle, setNewsTitle] = useState("");
  const [newsBody, setNewsBody] = useState("");
  const [newsCategory, setNewsCategory] = useState("General");
  const [newsIcon, setNewsIcon] = useState("Newspaper");
  const [newsAudience, setNewsAudience] = useState<string[]>(["all"]);
  const [newsPinned, setNewsPinned] = useState(false);

  const { data: savedUrl, isLoading } = useQuery({
    queryKey: ["app-settings", SETTINGS_KEY],
    queryFn: async () => {
      const { data, error } = await supabase.from("app_settings").select("value").eq("key", SETTINGS_KEY).maybeSingle();
      if (error) throw error;
      const url = data?.value || DEFAULT_URL;
      setDraft(url);
      return url;
    },
  });

  const { data: newsItems = [], isLoading: newsLoading } = useQuery({
    queryKey: ["kpc-news-admin"],
    queryFn: async () => {
      const { data, error } = await supabase.from("kpc_news" as any).select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as NewsItem[];
    },
  });

  const videoMutation = useMutation({
    mutationFn: async (url: string) => {
      const { error } = await supabase.from("app_settings").upsert({ key: SETTINGS_KEY, value: url, updated_at: new Date().toISOString() }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["app-settings", SETTINGS_KEY] }); toast.success("Vibes updated"); },
    onError: () => toast.error("Failed to save video URL"),
  });

  const addNewsMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("kpc_news" as any).insert({ title: newsTitle, body: newsBody, category: newsCategory, icon_key: newsIcon, pinned: newsPinned, audience: newsAudience.join(",") } as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kpc-news"] });
      queryClient.invalidateQueries({ queryKey: ["kpc-news-admin"] });
      setNewsTitle(""); setNewsBody(""); setNewsCategory("General"); setNewsIcon("Newspaper"); setNewsAudience(["all"]); setNewsPinned(false);
      toast.success("News item added");
    },
    onError: () => toast.error("Failed to add news"),
  });

  const deleteNewsMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("kpc_news" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kpc-news"] });
      queryClient.invalidateQueries({ queryKey: ["kpc-news-admin"] });
      toast.success("News item deleted");
    },
    onError: () => toast.error("Failed to delete"),
  });

  const save = () => { if (draft.trim()) videoMutation.mutate(draft.trim()); };

  return (
    <CRMLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display tracking-tight mb-2">Settings</h1>
          <p className="text-muted-foreground text-sm">Manage your CRM preferences.</p>
        </div>

        <Card className="shadow-none border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Play className="h-3.5 w-3.5 text-primary" />
              Vibes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">Set the YouTube or Vimeo URL shown on the Dashboard for all users.</p>
            <div className="space-y-1.5">
              <Label htmlFor="video-url" className="text-xs">Video URL</Label>
              {isLoading ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground py-2"><Loader2 className="h-3 w-3 animate-spin" /> Loading…</div>
              ) : (
                <div className="flex gap-2">
                  <Input id="video-url" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." className="text-sm" onKeyDown={(e) => { if (e.key === "Enter") save(); }} />
                  <Button size="sm" onClick={save} disabled={videoMutation.isPending || draft.trim() === savedUrl}>
                    {videoMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                    Save
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Signl News Management */}
        <Card className="shadow-none border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Newspaper className="h-3.5 w-3.5 text-primary" />
              Signl News
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">Post updates about conferences, client meetings, wins, and announcements visible on the Dashboard.</p>

            <div className="space-y-3 p-3 rounded-lg border bg-secondary/20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Title</Label>
                  <Input value={newsTitle} onChange={(e) => setNewsTitle(e.target.value)} placeholder="e.g. Attending CAIS Summit 2026" className="text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Category</Label>
                    <Select value={newsCategory} onValueChange={setNewsCategory}>
                      <SelectTrigger className="text-xs h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>{NEWS_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Icon</Label>
                    <Select value={newsIcon} onValueChange={setNewsIcon}>
                      <SelectTrigger className="text-xs h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>{NEWS_ICONS.map(i => <SelectItem key={i.value} value={i.value} className="text-xs">{i.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Details (optional)</Label>
                <Textarea value={newsBody} onChange={(e) => setNewsBody(e.target.value)} placeholder="Brief description..." className="text-sm min-h-[60px]" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Audience</Label>
                <div className="flex flex-wrap gap-3 pt-1">
                  {NEWS_AUDIENCES.map(a => {
                    const checked = newsAudience.includes(a.value);
                    return (
                      <div key={a.value} className="flex items-center gap-1.5">
                        <Checkbox
                          id={`aud-${a.value}`}
                          checked={checked}
                          onCheckedChange={(v) => {
                            const on = !!v;
                            setNewsAudience(prev => {
                              if (a.value === "all") return on ? ["all"] : [];
                              const next = on
                                ? [...prev.filter(x => x !== "all"), a.value]
                                : prev.filter(x => x !== a.value);
                              return next.length === 0 ? ["all"] : next;
                            });
                          }}
                        />
                        <Label htmlFor={`aud-${a.value}`} className="text-xs cursor-pointer">{a.label}</Label>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[10px] text-muted-foreground">Who should see this update on the Dashboard.</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox id="pin" checked={newsPinned} onCheckedChange={(v) => setNewsPinned(!!v)} />
                  <Label htmlFor="pin" className="text-xs cursor-pointer">Pin to top</Label>
                </div>
                <Button size="sm" onClick={() => addNewsMutation.mutate()} disabled={!newsTitle.trim() || addNewsMutation.isPending}>
                  {addNewsMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Add News
                </Button>
              </div>
            </div>

            {newsLoading ? (
              <div className="text-xs text-muted-foreground py-2"><Loader2 className="h-3 w-3 animate-spin inline mr-1" />Loading…</div>
            ) : newsItems.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-3">No news items yet.</p>
            ) : (
              <div className="space-y-2">
                {newsItems.map(item => (
                  <div key={item.id} className="flex items-center gap-3 p-2.5 rounded border bg-card text-xs group">
                    <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {item.pinned && <Pin className="h-2.5 w-2.5 text-warning shrink-0" />}
                        <span className="font-medium truncate">{item.title}</span>
                        <span className="text-[9px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded shrink-0">{item.category}</span>
                        <span className="text-[9px] text-primary bg-primary/10 px-1.5 py-0.5 rounded shrink-0">{NEWS_AUDIENCES.find(a => a.value === (item.audience || "all"))?.label ?? "All Users"}</span>
                      </div>
                      {item.body && <p className="text-[10px] text-muted-foreground truncate mt-0.5">{item.body}</p>}
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">{new Date(item.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive" onClick={() => deleteNewsMutation.mutate(item.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* SendGrid Sender Status */}
        <SendGridStatusCard />

        {/* Demo Data */}
        <DemoDataCard />
      </div>
    </CRMLayout>
  );
};

function DemoDataCard() {
  const [busy, setBusy] = useState<null | "clear">(null);

  const clearDemo = async () => {
    if (!confirm("Remove all [DEMO]-tagged deals, tasks, and engagement records?")) return;
    setBusy("clear");
    try {
      const { data, error } = await supabase.functions.invoke("demo-data", { body: { action: "clear" } });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success("Demo data cleared");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to clear demo data");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card className="shadow-none border">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <FlaskConical className="h-3.5 w-3.5 text-primary" />
          Demo Data
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Sample pipeline deals, tasks, and engagement records are tagged with <span className="font-mono">[DEMO]</span>.
          Remove them in one click when you're ready to go live.
        </p>
        <Button size="sm" variant="outline" onClick={clearDemo} disabled={busy === "clear"}>
          {busy === "clear" ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Trash2 className="h-3.5 w-3.5 mr-1" />}
          Clear demo data
        </Button>
      </CardContent>
    </Card>
  );
}

function SendGridStatusCard() {
  const { data, isLoading, isFetching, refetch, error } = useQuery({
    queryKey: ["sendgrid-status"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("sendgrid-status");
      if (error) throw error;
      return data as {
        success: boolean;
        from_email: string | null;
        from_name?: string;
        from_domain: string | null;
        domain_verified: boolean;
        sender_verified: boolean;
        verified: boolean;
        domain_record: { domain: string; valid: boolean } | null;
        sender_record: { from_email: string; verified: boolean } | null;
        all_authenticated_domains: { domain: string; valid: boolean }[];
        error?: string;
      };
    },
  });

  const verified = !!data?.verified;

  return (
    <Card className="shadow-none border">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Mail className="h-3.5 w-3.5 text-primary" />
          SendGrid Sender
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching} className="h-7 text-xs">
          <RefreshCw className={`h-3 w-3 mr-1 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
            <Loader2 className="h-3 w-3 animate-spin" /> Checking status…
          </div>
        ) : error || !data?.success ? (
          <div className="text-xs text-destructive">
            {data?.error || (error instanceof Error ? error.message : "Failed to load SendGrid status")}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg border bg-secondary/20 space-y-1">
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">From Address</div>
                <div className="text-sm font-medium font-mono break-all">
                  {data.from_name ? `${data.from_name} <${data.from_email}>` : data.from_email || "—"}
                </div>
              </div>
              <div className="p-3 rounded-lg border bg-secondary/20 space-y-1">
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Sender Domain</div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium font-mono">{data.from_domain || "—"}</span>
                  {verified ? (
                    <Badge variant="default" className="gap-1 bg-success text-success-foreground hover:bg-success">
                      <ShieldCheck className="h-3 w-3" /> Verified
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="gap-1">
                      <ShieldAlert className="h-3 w-3" /> Not verified
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-muted-foreground space-y-1">
              <div>
                Domain authentication:{" "}
                <span className={data.domain_verified ? "text-success font-medium" : "text-muted-foreground"}>
                  {data.domain_verified ? "Valid" : data.domain_record ? "Pending DNS" : "Not configured"}
                </span>
              </div>
              <div>
                Single sender verification:{" "}
                <span className={data.sender_verified ? "text-success font-medium" : "text-muted-foreground"}>
                  {data.sender_verified ? "Verified" : data.sender_record ? "Pending" : "Not configured"}
                </span>
              </div>
            </div>

            {data.all_authenticated_domains?.length > 0 && (
              <div className="pt-2 border-t">
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">All Authenticated Domains</div>
                <div className="flex flex-wrap gap-1.5">
                  {data.all_authenticated_domains.map((d) => (
                    <Badge key={d.domain} variant={d.valid ? "secondary" : "outline"} className="text-[10px] font-mono">
                      {d.domain} {d.valid ? "✓" : "⏳"}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default Settings;

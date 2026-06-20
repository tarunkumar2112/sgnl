import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Send, Loader2, Mail } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

type ResultRow = {
  id: string;
  name: string;
  email: string;
  job_title?: string | null;
  contact_type?: string | null;
  city?: string | null;
  state?: string | null;
};

type Msg = {
  role: "user" | "assistant";
  content: string;
  results?: ResultRow[];
};

const SUGGESTIONS = [
  "When was the last contact with Pinnacle Family Advisors?",
  "Show advisors who opened our last email but haven't replied",
  "Which firms in CA haven't been contacted in 60+ days?",
];

export function AskSignlPanel() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Record<string, ResultRow>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const toggleSelect = (row: ResultRow) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[row.id]) delete next[row.id];
      else next[row.id] = row;
      return next;
    });
  };

  const lastResults = messages
    .filter((m) => m.role === "assistant")
    .at(-1)?.results ?? [];

  const allSelected = lastResults.length > 0 && lastResults.every((r) => selected[r.id]);
  const someSelected = lastResults.length > 0 && lastResults.some((r) => selected[r.id]) && !allSelected;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelected((prev) => {
        const next = { ...prev };
        lastResults.forEach((r) => delete next[r.id]);
        return next;
      });
    } else {
      setSelected((prev) => {
        const next = { ...prev };
        lastResults.forEach((r) => { next[r.id] = r; });
        return next;
      });
    }
  };


  const composeWithSelected = () => {
    const rows = Object.values(selected);
    if (rows.length === 0) {
      toast.error("Select at least one contact first.");
      return;
    }
    const [primary, ...rest] = rows;
    navigate("/communications", {
      state: {
        prefill: {
          to: { name: primary.name, email: primary.email },
          // Use BCC so prospects don't see each other's addresses
          bcc: rest.map((r) => r.email),
          subject: "",
          body: "",
        },
      },
    });

  };

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    setInput("");
    setSelected({});
    const next: Msg[] = [...messages, { role: "user", content: q }];
    setMessages(next);
    setLoading(true);

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ask-sgnl`;
      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: next }),
      });

      if (!resp.ok || !resp.body) {
        if (resp.status === 429) toast.error("Rate limited — try again shortly.");
        else if (resp.status === 402) toast.error("AI credits exhausted.");
        else toast.error("Ask SGNL failed.");
        setLoading(false);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let acc = "";
      let results: ResultRow[] | undefined;
      let currentEvent: string | null = null;
      let done = false;
      setMessages((p) => [...p, { role: "assistant", content: "" }]);

      while (!done) {
        const { value, done: d } = await reader.read();
        if (d) break;
        buffer += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, nl);
          buffer = buffer.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);

          if (line === "") { currentEvent = null; continue; }
          if (line.startsWith("event: ")) { currentEvent = line.slice(7).trim(); continue; }
          if (!line.startsWith("data: ")) continue;

          const data = line.slice(6).trim();
          if (data === "[DONE]") { done = true; break; }

          if (currentEvent === "sgnl_results") {
            try {
              const parsed = JSON.parse(data);
              results = parsed.sgnl_results as ResultRow[];
              setMessages((p) =>
                p.map((m, i) => (i === p.length - 1 ? { ...m, results } : m)),
              );
            } catch {/* ignore */}
            continue;
          }

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              acc += delta;
              setMessages((p) =>
                p.map((m, i) => (i === p.length - 1 ? { ...m, content: acc } : m)),
              );
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("Ask SGNL failed.");
    } finally {
      setLoading(false);
    }
  };

  const selectedCount = Object.keys(selected).length;

  return (
    <Card className="shadow-none border opacity-0 animate-fade-up" style={{ animationDelay: "150ms", animationFillMode: "forwards" }}>
      <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Ask SGNL
        </CardTitle>
        <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">Natural Language · CRM</span>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        {messages.length === 0 ? (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Ask about contacts, firms, last touch, engagement, or pipeline.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-[11px] px-2 py-1 rounded-md border border-border bg-secondary/40 hover:bg-secondary text-foreground/80 hover:text-foreground transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ScrollArea className="h-[320px] pr-2" ref={scrollRef as any}>
            <div className="space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`text-xs ${m.role === "user" ? "text-foreground" : "text-foreground/90"}`}>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-0.5">
                    {m.role === "user" ? "You" : "SGNL"}
                  </div>
                  {m.role === "assistant" ? (
                    <>
                      <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-strong:text-foreground text-xs leading-relaxed">
                        <ReactMarkdown>{m.content || "…"}</ReactMarkdown>
                      </div>
                      {m.results && m.results.length > 0 && (
                        <div className="mt-2 border border-border/60 rounded-md divide-y divide-border/60">
                          <div className="flex items-center gap-2 px-2 py-1.5 bg-secondary/30 border-b border-border/60">
                            <Checkbox
                              checked={allSelected ? true : someSelected ? "indeterminate" : false}
                              onCheckedChange={toggleSelectAll}
                            />
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                              Select all ({lastResults.length})
                            </span>
                          </div>
                          {m.results.map((r) => {
                            const isOn = !!selected[r.id];
                            return (
                              <label
                                key={r.id}
                                className="flex items-center gap-2 px-2 py-1.5 hover:bg-secondary/40 cursor-pointer"
                              >
                                <Checkbox checked={isOn} onCheckedChange={() => toggleSelect(r)} />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-medium truncate">{r.name}</span>
                                    {r.state && (
                                      <span className="text-[10px] font-mono text-muted-foreground">{r.state}</span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-muted-foreground truncate">
                                    {r.email}
                                    {r.job_title ? ` · ${r.job_title}` : ""}
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>

                      )}
                    </>
                  ) : (
                    <div className="leading-relaxed">{m.content}</div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <Loader2 className="h-3 w-3 animate-spin" /> thinking…
                </div>
              )}
            </div>
          </ScrollArea>
        )}

        {selectedCount > 0 && (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md bg-secondary/60 border border-border/60">
            <span className="text-[11px] text-foreground">
              {selectedCount} selected · first as <span className="font-medium">To</span>, rest as <span className="font-medium">BCC</span> <span className="text-muted-foreground/70">(hidden from each other)</span>
            </span>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" className="h-7 text-[11px]" onClick={() => setSelected({})}>
                Clear
              </Button>
              <Button size="sm" className="h-7 text-[11px] gap-1.5" onClick={composeWithSelected}>
                <Mail className="h-3 w-3" /> Compose
              </Button>
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => { e.preventDefault(); send(input); }}
          className="flex gap-2 items-center pt-1"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your CRM…"
            className="h-8 text-xs"
            disabled={loading}
          />
          <Button type="submit" size="sm" className="h-8 px-3" disabled={loading || !input.trim()}>
            <Send className="h-3.5 w-3.5" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

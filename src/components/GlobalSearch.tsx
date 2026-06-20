import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Users } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { firms, advisors } from "@/data/mockData";


export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const [query, setQuery] = useState("");

  const filteredFirms = useMemo(() => {
    if (!query) return firms.slice(0, 5);
    const q = query.toLowerCase();
    return firms.filter(f => f.name.toLowerCase().includes(q) || f.crd.includes(q)).slice(0, 5);
  }, [query]);

  const filteredAdvisors = useMemo(() => {
    if (!query) return advisors.slice(0, 5);
    const q = query.toLowerCase();
    return advisors.filter(a => a.name.toLowerCase().includes(q) || a.firmName.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)).slice(0, 5);
  }, [query]);


  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground bg-secondary/60 hover:bg-secondary border border-border rounded-md px-3 py-1.5 transition-colors"
      >
        <span>Search…</span>
        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search firms, advisors, products…" value={query} onValueChange={setQuery} />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {filteredFirms.length > 0 && (
            <CommandGroup heading="Firms">
              {filteredFirms.map(f => (
                <CommandItem key={f.id} onSelect={() => { navigate("/firms"); setOpen(false); }} className="gap-2">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-medium">{f.name}</span>
                    <span className="text-[10px] text-muted-foreground ml-2">CRD #{f.crd} · {f.aumDisplay}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {filteredAdvisors.length > 0 && (
            <CommandGroup heading="Advisors">
              {filteredAdvisors.map(a => (
                <CommandItem key={a.id} onSelect={() => { navigate("/advisors"); setOpen(false); }} className="gap-2">
                  <Users className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-medium">{a.name}</span>
                    <span className="text-[10px] text-muted-foreground ml-2">{a.firmName}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}

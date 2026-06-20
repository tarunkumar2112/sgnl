import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { User, Building2, Briefcase } from "lucide-react";

interface ContactResult {
  name: string;
  email: string;
  firm: string;
  source: "advisor" | "client" | "family_office";
  subtitle?: string;
}

interface Props {
  name: string;
  email: string;
  onSelect: (name: string, email: string, firm?: string) => void;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  namePlaceholder?: string;
  emailPlaceholder?: string;
}

export function RecipientAutocomplete({
  name,
  email,
  onSelect,
  onNameChange,
  onEmailChange,
  namePlaceholder = "Jane Smith",
  emailPlaceholder = "jane@example.com",
}: Props) {
  const [results, setResults] = useState<ContactResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeField, setActiveField] = useState<"name" | "email" | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const search = async (query: string) => {
    if (query.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    const pattern = `%${query}%`;
    const collected: ContactResult[] = [];

    // Search profiles (advisors / fund contacts) — join firm name
    const { data: profiles } = await supabase
      .from("profiles")
      .select("full_name, email, job_title, contact_type, firms:firm_id(name)")
      .or(`full_name.ilike.${pattern},email.ilike.${pattern}`)
      .limit(8);

    if (profiles) {
      for (const p of profiles) {
        if (p.email) {
          const firmName = (p.firms as any)?.name || "";
          const typeLabel = p.contact_type === "wealth_advisor" ? "Wealth Advisor"
            : p.contact_type === "prospect_advisor" ? "Prospect"
            : p.contact_type === "family_office" ? "Family Office"
            : p.contact_type === "friend_of_firm" ? "Friend of Firm"
            : p.contact_type === "service_provider" ? "Service Provider"
            : "Contact";
          collected.push({
            name: p.full_name,
            email: p.email,
            firm: firmName,
            source: "advisor",
            subtitle: [p.job_title, firmName, typeLabel].filter(Boolean).join(" · "),
          });
        }
      }
    }

    // Search clients
    const { data: clients } = await supabase
      .from("clients")
      .select("full_name, email, company, investor_type")
      .or(`full_name.ilike.${pattern},email.ilike.${pattern}`)
      .limit(5);

    if (clients) {
      for (const c of clients) {
        if (c.email) {
          collected.push({
            name: c.full_name,
            email: c.email,
            firm: c.company || "",
            source: "client",
            subtitle: [c.company, c.investor_type].filter(Boolean).join(" · "),
          });
        }
      }
    }

    // Search family offices
    const { data: fos } = await supabase
      .from("family_offices")
      .select("primary_contact, email, office_name")
      .or(`primary_contact.ilike.${pattern},email.ilike.${pattern},office_name.ilike.${pattern}`)
      .limit(4);

    if (fos) {
      for (const fo of fos) {
        if (fo.email && fo.primary_contact) {
          collected.push({
            name: fo.primary_contact,
            email: fo.email,
            firm: fo.office_name || "Family Office",
            source: "family_office",
            subtitle: fo.office_name || "Family Office",
          });
        }
      }
    }

    // Deduplicate by email
    const seen = new Set<string>();
    const unique = collected.filter(c => {
      const key = c.email.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    setResults(unique);
    setShowDropdown(unique.length > 0);
  };

  const handleInputChange = (field: "name" | "email", value: string) => {
    if (field === "name") onNameChange(value);
    else onEmailChange(value);

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(value), 250);
    setActiveField(field);
  };

  const handleSelect = (result: ContactResult) => {
    onSelect(result.name, result.email, result.firm);
    setShowDropdown(false);
    setResults([]);
  };

  const sourceIcon = (source: ContactResult["source"]) => {
    switch (source) {
      case "advisor": return <User className="w-3.5 h-3.5 text-primary shrink-0" />;
      case "client": return <Briefcase className="w-3.5 h-3.5 text-success shrink-0" />;
      case "family_office": return <Building2 className="w-3.5 h-3.5 text-warning shrink-0" />;
    }
  };

  const sourceLabel = (source: ContactResult["source"]) => {
    switch (source) {
      case "advisor": return "Advisor";
      case "client": return "Client";
      case "family_office": return "Family Office";
    }
  };

  return (
    <div ref={containerRef} className="relative flex items-center gap-2 flex-1">
      <Input
        value={name}
        onChange={(e) => handleInputChange("name", e.target.value)}
        onFocus={() => { setActiveField("name"); if (results.length > 0) setShowDropdown(true); }}
        placeholder={namePlaceholder}
        className="flex-1"
        autoComplete="off"
      />
      <Input
        type="email"
        value={email}
        onChange={(e) => handleInputChange("email", e.target.value)}
        onFocus={() => { setActiveField("email"); if (results.length > 0) setShowDropdown(true); }}
        placeholder={emailPlaceholder}
        className="flex-1"
        autoComplete="off"
      />

      {showDropdown && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-popover border border-border rounded-md shadow-lg max-h-56 overflow-y-auto">
          {results.map((r, i) => (
            <button
              key={`${r.email}-${i}`}
              type="button"
              className="w-full flex items-start gap-2.5 px-3 py-2 text-left hover:bg-accent/50 transition-colors text-sm"
              onClick={() => handleSelect(r)}
            >
              {sourceIcon(r.source)}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground truncate">{r.name}</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider shrink-0">{sourceLabel(r.source)}</span>
                </div>
                <div className="text-xs text-muted-foreground truncate">{r.email}</div>
                {r.subtitle && <div className="text-[11px] text-muted-foreground/70 truncate">{r.subtitle}</div>}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

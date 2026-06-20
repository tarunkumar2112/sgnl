import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Upload, AlertCircle, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type ColumnConfig = {
  /** DB column name */
  key: string;
  /** Display label */
  label: string;
  /** CSV header aliases (case-insensitive) */
  aliases: string[];
  required?: boolean;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tableName: string;
  title: string;
  columns: ColumnConfig[];
  /** Extra static fields merged into every row (e.g. assigned_to) */
  extraFields?: Record<string, string>;
  /** Called after successful import */
  onSuccess: () => void;
  /** Optional: resolve a CSV value to a DB value (e.g. firm name → firm_id) */
  resolveField?: (key: string, value: string) => Promise<string | null>;
};

/** Parse a CSV line respecting quoted commas */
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

export function CSVImportModal({ open, onOpenChange, tableName, title, columns, extraFields, onSuccess, resolveField }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const reset = () => {
    setFile(null);
    setHeaders([]);
    setRows([]);
    setMapping({});
    setResult(null);
    setImporting(false);
  };

  const handleFile = (f: File) => {
    setResult(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split(/\r?\n/).filter(l => l.trim());
      if (lines.length < 2) {
        toast({ title: "Invalid CSV", description: "File must have a header row and at least one data row.", variant: "destructive" });
        return;
      }
      const hdrs = parseLine(lines[0]);
      const dataRows = lines.slice(1).map(parseLine);
      setHeaders(hdrs);
      setRows(dataRows);
      setFile(f);

      // Auto-map columns
      const autoMap: Record<string, string> = {};
      for (const col of columns) {
        const match = hdrs.findIndex(h =>
          col.aliases.some(a => a.toLowerCase() === h.toLowerCase())
        );
        if (match >= 0) autoMap[col.key] = hdrs[match];
      }
      setMapping(autoMap);
    };
    reader.readAsText(f);
  };

  const requiredCols = columns.filter(c => c.required);
  const unmappedRequired = requiredCols.filter(c => !mapping[c.key]);

  const getRowValue = (row: string[], headerName: string) => {
    const idx = headers.indexOf(headerName);
    return idx >= 0 ? row[idx] || "" : "";
  };

  const handleImport = async () => {
    setImporting(true);
    let imported = 0;
    let skipped = 0;

    // Build rows for insert
    const insertRows: Record<string, string>[] = [];
    for (const row of rows) {
      const record: Record<string, string> = { ...extraFields };
      let valid = true;

      for (const col of columns) {
        const csvHeader = mapping[col.key];
        const value = csvHeader ? getRowValue(row, csvHeader) : "";
        if (col.required && !value.trim()) {
          valid = false;
          break;
        }
        if (value.trim()) record[col.key] = value.trim();
      }

      if (!valid) {
        skipped++;
        continue;
      }

      // Resolve special fields
      if (resolveField) {
        for (const col of columns) {
          if (record[col.key]) {
            const resolved = await resolveField(col.key, record[col.key]);
            if (resolved !== null) record[col.key] = resolved;
          }
        }
      }

      insertRows.push(record);
    }

    // Batch insert in chunks of 50
    for (let i = 0; i < insertRows.length; i += 50) {
      const chunk = insertRows.slice(i, i + 50);
      const { error } = await supabase.from(tableName as any).insert(chunk as any);
      if (error) {
        toast({ title: "Import error", description: error.message, variant: "destructive" });
        skipped += chunk.length;
      } else {
        imported += chunk.length;
      }
    }

    setResult({ imported, skipped });
    setImporting(false);

    if (imported > 0) {
      toast({ title: "Import complete", description: `Imported ${imported} of ${imported + skipped} rows.` });
      onSuccess();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold">{title}</DialogTitle>
        </DialogHeader>

        {!file ? (
          <div className="flex flex-col items-center gap-4 py-8">
            <div
              className="w-full border-2 border-dashed border-border rounded-lg p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Click to upload a .csv file</p>
              <p className="text-[10px] text-muted-foreground">Or drag and drop</p>
            </div>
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
        ) : result ? (
          <div className="flex flex-col items-center gap-3 py-8">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
            <p className="text-sm font-medium">Import Complete</p>
            <p className="text-xs text-muted-foreground">
              {result.imported} imported, {result.skipped} skipped
            </p>
            <Button size="sm" className="text-xs h-8" onClick={() => { reset(); onOpenChange(false); }}>
              Done
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Column mapping */}
            <div>
              <p className="text-xs font-medium mb-2">Column Mapping</p>
              <div className="grid grid-cols-2 gap-2">
                {columns.map(col => (
                  <div key={col.key} className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground w-28 shrink-0 truncate">
                      {col.label}{col.required ? " *" : ""}
                    </span>
                    <select
                      className="flex-1 h-7 text-[10px] rounded border border-input bg-background px-2"
                      value={mapping[col.key] || ""}
                      onChange={(e) => setMapping(m => ({ ...m, [col.key]: e.target.value }))}
                    >
                      <option value="">— skip —</option>
                      {headers.map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
              {unmappedRequired.length > 0 && (
                <div className="flex items-center gap-1.5 mt-2 text-destructive">
                  <AlertCircle className="h-3 w-3" />
                  <span className="text-[10px]">Required: {unmappedRequired.map(c => c.label).join(", ")}</span>
                </div>
              )}
            </div>

            {/* Preview */}
            <div>
              <p className="text-xs font-medium mb-2">Preview ({rows.length} rows)</p>
              <div className="border rounded-lg overflow-auto max-h-52">
                <table className="w-full text-[10px]">
                  <thead>
                    <tr className="bg-secondary/50 border-b">
                      {columns.filter(c => mapping[c.key]).map(col => (
                        <th key={col.key} className="text-left p-2 font-medium text-muted-foreground whitespace-nowrap">
                          {col.label}
                        </th>
                      ))}
                      <th className="p-2 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 10).map((row, i) => {
                      const missingRequired = requiredCols.some(c => {
                        const h = mapping[c.key];
                        return !h || !getRowValue(row, h).trim();
                      });
                      return (
                        <tr key={i} className={`border-b ${missingRequired ? "bg-destructive/5" : ""}`}>
                          {columns.filter(c => mapping[c.key]).map(col => (
                            <td key={col.key} className="p-2 truncate max-w-[120px]">
                              {getRowValue(row, mapping[col.key])}
                            </td>
                          ))}
                          <td className="p-2">
                            {missingRequired ? (
                              <Badge variant="destructive" className="text-[9px] px-1.5 py-0">skip</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-[9px] px-1.5 py-0">ok</Badge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {rows.length > 10 && (
                <p className="text-[10px] text-muted-foreground mt-1">Showing 10 of {rows.length} rows</p>
              )}
            </div>
          </div>
        )}

        {file && !result && (
          <DialogFooter>
            <Button variant="outline" size="sm" className="text-xs h-8" onClick={reset}>
              Back
            </Button>
            <Button
              size="sm"
              className="text-xs h-8"
              onClick={handleImport}
              disabled={importing || unmappedRequired.length > 0}
            >
              {importing ? "Importing…" : `Import ${rows.length} Rows`}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

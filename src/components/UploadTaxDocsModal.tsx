import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, CheckCircle2, AlertCircle, Loader2, FileText, Archive } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import JSZip from "jszip";

type InvestorLookup = { id: string; full_name: string; formidium_id: string | null };

type ParsedFile = {
  file: File;
  formidium_id: string;
  tax_year: number;
  investor: InvestorLookup | null;
};

/**
 * Parse formidium_id from filename patterns:
 * - "INVESTOR NAME INVCSD1610692.pdf" (formidium_id at end)
 * - "FormidiumID_TaxEst_2025.pdf" (formidium_id at start before underscore)
 */
const parseFilename = (name: string): { formidium_id: string; tax_year: number } | null => {
  const base = name.replace(/\.pdf$/i, "");

  // Pattern 1: INVCSD#### at the end (space or underscore separated)
  const invcsdMatch = base.match(/(INVCSD\d+)\s*$/i);
  if (invcsdMatch) {
    const formidium_id = invcsdMatch[1].toUpperCase();
    // Look for a standalone 4-digit year (20xx or 19xx) OUTSIDE the formidium ID
    const withoutId = base.replace(invcsdMatch[1], "");
    const yearMatch = withoutId.match(/\b((?:19|20)\d{2})\b/);
    // Default to previous year (tax docs are always for the prior tax year)
    const defaultYear = new Date().getFullYear() - 1;
    const tax_year = yearMatch ? parseInt(yearMatch[1]) : defaultYear;
    return { formidium_id, tax_year };
  }

  // Pattern 2: FormidiumID_something_2025
  const parts = base.split("_");
  if (parts.length >= 2) {
    const formidium_id = parts[0].toUpperCase().trim();
    if (!formidium_id) return null;
    const defaultYear = new Date().getFullYear() - 1;
    let tax_year = defaultYear;
    for (const p of parts.slice(1)) {
      const m = p.match(/\b((?:19|20)\d{2})\b/);
      if (m) { tax_year = parseInt(m[1]); break; }
    }
    return { formidium_id, tax_year };
  }

  return null;
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  investors: InvestorLookup[];
  onSuccess: () => void;
  currentProfileId?: string;
}

export const UploadTaxDocsModal = ({ open, onOpenChange, investors, onSuccess, currentProfileId }: Props) => {
  const [files, setFiles] = useState<ParsedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const parsePdfs = (pdfFiles: File[]): ParsedFile[] => {
    const parsed: ParsedFile[] = [];
    for (const file of pdfFiles) {
      const info = parseFilename(file.name);
      if (!info) continue;
      const investor = investors.find(
        (i) => i.formidium_id?.toUpperCase() === info.formidium_id
      ) || null;
      parsed.push({ file, ...info, investor });
    }
    return parsed;
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;

    const allPdfs: File[] = [];
    const zipFiles: File[] = [];

    for (const file of Array.from(selected)) {
      if (file.name.toLowerCase().endsWith(".zip")) {
        zipFiles.push(file);
      } else {
        allPdfs.push(file);
      }
    }

    if (zipFiles.length > 0) {
      setExtracting(true);
      try {
        for (const zipFile of zipFiles) {
          const zip = await JSZip.loadAsync(zipFile);
          const entries = Object.entries(zip.files).filter(
            ([name, entry]) =>
              !entry.dir &&
              name.toLowerCase().endsWith(".pdf") &&
              !name.startsWith("__MACOSX")
          );
          for (const [name, entry] of entries) {
            const blob = await entry.async("blob");
            const baseName = name.split("/").pop() || name;
            allPdfs.push(new File([blob], baseName, { type: "application/pdf" }));
          }
        }
      } catch (err) {
        console.error("ZIP extraction failed:", err);
        toast.error("Failed to extract ZIP file");
      } finally {
        setExtracting(false);
      }
    }

    setFiles(parsePdfs(allPdfs));
  };

  const matched = files.filter((f) => f.investor);
  const unmatched = files.length - matched.length;

  const handleUpload = async () => {
    if (matched.length === 0) return;
    setUploading(true);
    setProgress({ current: 0, total: matched.length });

    let success = 0;
    let failed = 0;

    for (const f of matched) {
      try {
        const safeName = f.investor!.full_name.replace(/[^a-zA-Z0-9 ]/g, "").replace(/\s+/g, "_");
        const storagePath = `tax-estimates/${f.formidium_id}/KPC_Tax_Estimate_${safeName}_${f.tax_year}.pdf`;

        // Upload to storage
        const { error: storageErr } = await supabase.storage
          .from("client-statements")
          .upload(storagePath, f.file, { upsert: true, contentType: "application/pdf" });
        if (storageErr) throw storageErr;

        // Upsert record
        const { error: dbErr } = await supabase
          .from("client_tax_documents" as any)
          .upsert(
            {
              investor_id: f.investor!.id,
              formidium_id: f.formidium_id,
              tax_year: f.tax_year,
              document_type: "tax_estimate",
              file_path: storagePath,
              uploaded_by: currentProfileId || null,
            },
            { onConflict: "formidium_id,tax_year,document_type" }
          );
        if (dbErr) throw dbErr;
        success++;
      } catch (err: unknown) {
        console.error(`Failed ${f.file.name}:`, err);
        failed++;
      }
      setProgress({ current: success + failed, total: matched.length });
    }

    toast.success(`Uploaded ${success} tax document${success !== 1 ? "s" : ""}${failed ? `, ${failed} failed` : ""}`);
    setFiles([]);
    onSuccess();
    onOpenChange(false);
    setUploading(false);
    setProgress(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleClear = () => {
    setFiles([]);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base">Upload Tax Estimates</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.zip"
              multiple
              className="hidden"
              onChange={handleFiles}
            />
            {extracting ? (
              <>
                <Loader2 className="h-8 w-8 mx-auto text-muted-foreground mb-2 animate-spin" />
                <p className="text-sm text-muted-foreground">Extracting PDFs from ZIP…</p>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground mb-1">Select PDF files or a ZIP archive containing PDFs</p>
                <p className="text-[10px] text-muted-foreground mb-3">
                  Filename format: <span className="font-mono text-foreground">FormidiumID_TaxEst_2025.pdf</span>
                  <br />
                  The formidium ID before the first underscore is used to match investors.
                </p>
                <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} className="gap-1.5">
                  <Archive className="h-3.5 w-3.5" />
                  Choose Files
                </Button>
              </>
            )}
          </div>

          {files.length > 0 && (
            <>
              <div className="flex items-center gap-3 text-xs">
                <Badge variant="default" className="gap-1">
                  <CheckCircle2 className="h-3 w-3" /> {matched.length} matched
                </Badge>
                {unmatched > 0 && (
                  <Badge variant="destructive" className="gap-1">
                    <AlertCircle className="h-3 w-3" /> {unmatched} unmatched
                  </Badge>
                )}
              </div>

              <div className="max-h-[350px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Filename</TableHead>
                      <TableHead className="text-xs">Formidium ID</TableHead>
                      <TableHead className="text-xs">Investor</TableHead>
                      <TableHead className="text-xs">Tax Year</TableHead>
                      <TableHead className="text-xs">Match</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {files.map((f, i) => (
                      <TableRow key={i} className={!f.investor ? "bg-destructive/5" : ""}>
                        <TableCell className="text-xs font-mono truncate max-w-[200px]">
                          {f.file.name}
                        </TableCell>
                        <TableCell className="text-xs font-mono">{f.formidium_id}</TableCell>
                        <TableCell className="text-xs">
                          {f.investor?.full_name || <span className="text-destructive">Not found</span>}
                        </TableCell>
                        <TableCell className="text-xs">{f.tax_year}</TableCell>
                        <TableCell>
                          {f.investor ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                          ) : (
                            <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {progress && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <FileText className="h-3 w-3" /> Uploading…
                    </span>
                    <span>{progress.current}/{progress.total}</span>
                  </div>
                  <Progress value={(progress.current / progress.total) * 100} className="h-1.5" />
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={handleClear} disabled={uploading}>
                  Clear
                </Button>
                <Button
                  size="sm"
                  onClick={handleUpload}
                  disabled={uploading || matched.length === 0}
                  className="gap-1.5"
                >
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  Upload {matched.length} File{matched.length !== 1 ? "s" : ""}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

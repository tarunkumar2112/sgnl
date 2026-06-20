import { useState, useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Upload, Loader2, CheckCircle2, AlertCircle, FileText, Trash2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExtractedFund {
  extracted_name: string;
  matched_id: string | null;
  matched_slug: string | null;
  matched_display_name: string | null;
  data: {
    fund_name: string;
    subtitle: string | null;
    strategy_aum: string | null;
    inception: string | null;
    minimum: string | null;
    annualized_itd: number | null;
    total_invested: number | null;
  };
}

interface ExtractedFile {
  file_name: string;
  error?: string;
  fund_mappings: ExtractedFund[];
}

interface AvailableFund {
  id: string;
  slug: string;
  display_name: string;
}

interface PreviewResult {
  mode: string;
  extracted: ExtractedFile[];
  available_funds: AvailableFund[];
}

export function FundReportUploader() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [folder, setFolder] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [files, setFiles] = useState<File[]>([]);
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [mappingOverrides, setMappingOverrides] = useState<Record<string, string>>({});
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ folder: string; name: string } | null>(null);

  const { data: uploadedReports, isLoading: loadingReports, refetch: refetchReports } = useQuery({
    queryKey: ["fund-reports-storage", folder],
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from("fund-reports")
        .list(folder, { limit: 200, sortBy: { column: "created_at", order: "desc" } });
      if (error) throw error;
      return (data || []).filter((f) => f.name && !f.name.endsWith("/"));
    },
  });

  const deleteMut = useMutation({
    mutationFn: async ({ folder, name }: { folder: string; name: string }) => {
      const { error } = await supabase.storage.from("fund-reports").remove([`${folder}/${name}`]);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Report deleted" });
      setDeleteTarget(null);
      refetchReports();
    },
    onError: (err: any) => {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    },
  });

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []).filter((f) =>
      f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    setFiles(selected);
    setPreview(null);
  }, []);

  const uploadAndPreview = async () => {
    if (files.length === 0) {
      toast({ title: "No PDF files selected", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      // Upload files to storage
      for (const file of files) {
        const path = `${folder}/${file.name}`;
        const { error } = await supabase.storage.from("fund-reports").upload(path, file, { upsert: true });
        if (error) {
          console.error(`Upload error for ${file.name}:`, error);
          toast({ title: `Failed to upload ${file.name}`, description: error.message, variant: "destructive" });
          return;
        }
      }

      // Call edge function in preview mode
      const { data, error } = await supabase.functions.invoke("process-fund-reports", {
        body: { folder, mode: "preview" },
      });

      if (error) throw error;
      setPreview(data as PreviewResult);
      setIsConfirmOpen(true);
    } catch (err: any) {
      toast({ title: "Processing failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const confirmMut = useMutation({
    mutationFn: async () => {
      if (!preview) throw new Error("No preview data");
      const { data, error } = await supabase.functions.invoke("process-fund-reports", {
        body: {
          mode: "confirm",
          confirmed_data: {
            files: preview.extracted,
            mapping_overrides: mappingOverrides,
          },
        },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      qc.invalidateQueries({ queryKey: ["fund-reports"] });
      toast({
        title: "Fund reports updated",
        description: `${data.funds_updated} updated, ${data.funds_created} created${data.errors?.length ? `, ${data.errors.length} errors` : ""}`,
      });
      setIsConfirmOpen(false);
      setPreview(null);
      setFiles([]);
      setMappingOverrides({});
    },
    onError: (err: any) => {
      toast({ title: "Update failed", description: err.message, variant: "destructive" });
    },
  });

  const totalFunds = preview?.extracted.reduce((sum, f) => sum + f.fund_mappings.length, 0) || 0;
  const matchedFunds = preview?.extracted.reduce(
    (sum, f) => sum + f.fund_mappings.filter((m) => m.matched_id || mappingOverrides[m.extracted_name]).length, 0
  ) || 0;

  return (
    <div className="border rounded-lg p-6 bg-card space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-md bg-primary/10">
          <Upload className="w-5 h-5 text-primary" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground">Upload Monthly Reports</h3>
          <p className="text-xs text-muted-foreground">Upload PDFs to extract and update fund metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_2fr_auto] gap-3 items-end">
        <div className="space-y-1.5">
          <Label htmlFor="folder" className="text-xs">Folder</Label>
          <Input
            id="folder"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            placeholder="2026-03"
            className="h-9 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pdf-files" className="text-xs">PDF Reports</Label>
          <Input
            id="pdf-files"
            type="file"
            accept=".pdf"
            multiple
            onChange={handleFileChange}
            className="h-9 text-sm"
          />
        </div>
        <Button onClick={uploadAndPreview} disabled={uploading || files.length === 0} size="sm" className="gap-2">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? "Processing…" : "Upload & Preview"}
        </Button>
      </div>

      {files.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {files.length} file{files.length > 1 ? "s" : ""} selected: {files.map((f) => f.name).join(", ")}
        </p>
      )}

      {/* Uploaded reports in this folder */}
      <div className="border-t border-border/60 pt-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-foreground">
              Uploaded Reports in <span className="font-mono">{folder || "—"}</span>
            </span>
            {uploadedReports && (
              <span className="text-[10px] text-muted-foreground">({uploadedReports.length})</span>
            )}
          </div>
          <Button variant="ghost" size="sm" className="h-7 text-[11px] gap-1" onClick={() => refetchReports()}>
            <RefreshCw className="w-3 h-3" /> Refresh
          </Button>
        </div>

        {loadingReports ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading…
          </div>
        ) : !uploadedReports || uploadedReports.length === 0 ? (
          <p className="text-xs text-muted-foreground py-2">No reports uploaded in this folder yet.</p>
        ) : (
          <ul className="space-y-1 max-h-64 overflow-y-auto">
            {uploadedReports.map((f) => (
              <li
                key={f.name}
                className="flex items-center justify-between gap-2 px-2 py-1.5 rounded border border-border/50 bg-muted/20 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span className="text-xs text-foreground truncate">{f.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                  onClick={() => setDeleteTarget({ folder, name: f.name })}
                  aria-label={`Delete ${f.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete report?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove{" "}
              <span className="font-mono">{deleteTarget?.folder}/{deleteTarget?.name}</span> from
              storage. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMut.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (deleteTarget) deleteMut.mutate(deleteTarget);
              }}
              disabled={deleteMut.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMut.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>


      {/* Confirm Dialog */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Review Extracted Data</DialogTitle>
            <DialogDescription>
              {totalFunds} fund{totalFunds !== 1 ? "s" : ""} extracted, {matchedFunds} matched to existing records.
              Review mappings and confirm to update.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {preview?.extracted.map((file) => (
              <div key={file.file_name} className="space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{file.file_name}</span>
                  {file.error && (
                    <span className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {file.error}
                    </span>
                  )}
                </div>

                {file.fund_mappings.map((mapping) => {
                  const overrideId = mappingOverrides[mapping.extracted_name];
                  const isMatched = !!mapping.matched_id || !!overrideId;

                  return (
                    <div
                      key={mapping.extracted_name}
                      className="border rounded-md p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {isMatched ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-amber-500" />
                          )}
                          <span className="font-medium text-sm">{mapping.extracted_name}</span>
                        </div>
                        <Select
                          value={overrideId || mapping.matched_id || "__new__"}
                          onValueChange={(v) =>
                            setMappingOverrides((prev) => ({
                              ...prev,
                              [mapping.extracted_name]: v === "__new__" ? "" : v,
                            }))
                          }
                        >
                          <SelectTrigger className="w-[220px] h-8 text-xs">
                            <SelectValue placeholder="Map to fund…" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="__new__">+ Create new fund</SelectItem>
                            {preview?.available_funds.map((f) => (
                              <SelectItem key={f.id} value={f.id}>
                                {f.display_name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {mapping.data.strategy_aum && (
                          <div>
                            <span className="text-muted-foreground">AUM:</span>{" "}
                            <span className="font-medium">{mapping.data.strategy_aum}</span>
                          </div>
                        )}
                        {mapping.data.annualized_itd !== null && (
                          <div>
                            <span className="text-muted-foreground">ITD:</span>{" "}
                            <span className="font-medium text-emerald-600">+{mapping.data.annualized_itd}%</span>
                          </div>
                        )}
                        {mapping.data.total_invested !== null && (
                          <div>
                            <span className="text-muted-foreground">Invested:</span>{" "}
                            <span className="font-medium">
                              ${mapping.data.total_invested >= 1_000_000
                                ? `${(mapping.data.total_invested / 1_000_000).toFixed(1)}M`
                                : mapping.data.total_invested.toLocaleString()}
                            </span>
                          </div>
                        )}
                        {mapping.data.inception && (
                          <div>
                            <span className="text-muted-foreground">Inception:</span>{" "}
                            <span className="font-medium">{mapping.data.inception}</span>
                          </div>
                        )}
                        {mapping.data.minimum && (
                          <div>
                            <span className="text-muted-foreground">Minimum:</span>{" "}
                            <span className="font-medium">{mapping.data.minimum}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>Cancel</Button>
            <Button onClick={() => confirmMut.mutate()} disabled={confirmMut.isPending} className="gap-2">
              {confirmMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm & Update ({totalFunds} fund{totalFunds !== 1 ? "s" : ""})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

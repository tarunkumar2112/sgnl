import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CRMLayout } from "@/components/CRMLayout";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Upload, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function ImportContacts() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [owners, setOwners] = useState<{ id: string; full_name: string }[]>([]);
  const [selectedOwner, setSelectedOwner] = useState<string>("");

  useEffect(() => {
    supabase
      .from("profiles")
      .select("id, full_name")
      .in("role", ["admin", "superuser", "senior_sales"])
      .order("full_name")
      .then(({ data }) => {
        if (data) setOwners(data);
      });
  }, []);

  const handleImport = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".csv";

      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) {
          setLoading(false);
          return;
        }

        const csvText = await file.text();

        const body: any = { csv_text: csvText };
        if (selectedOwner) body.owner_id = selectedOwner;

        const { data, error: fnError } = await supabase.functions.invoke(
          "import-categorized-contacts",
          { body }
        );

        if (fnError) {
          setError(fnError.message);
        } else {
          setResult(data);
        }
        setLoading(false);
      };

      input.click();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setLoading(false);
    }
  };

  return (
    <CRMLayout>
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Import Categorized Contacts</h1>
        <p className="text-muted-foreground">
          Upload your CSV with columns: First Name, Last Name, Email, Job Title, Phone, City, State, LinkedIn URL, CRD, Firm Name, Firm CRD, Contact Category
        </p>

        <div className="space-y-2">
          <Label>Assign Owner</Label>
          <Select value={selectedOwner} onValueChange={setSelectedOwner}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="No owner (unassigned)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No owner (unassigned)</SelectItem>
              {owners.map((o) => (
                <SelectItem key={o.id} value={o.id}>{o.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleImport} disabled={loading} size="lg" className="gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {loading ? "Importing..." : "Select CSV & Import"}
        </Button>

        {error && (
          <Card className="border-destructive">
            <CardContent className="pt-4 text-destructive">{error}</CardContent>
          </Card>
        )}

        {result && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-success">
                <CheckCircle className="h-5 w-5" /> Import Complete
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p>Total rows: <strong>{result.total_rows}</strong></p>
              <p>Created: <strong>{result.created}</strong></p>
              <p>Skipped (existing): <strong>{result.skipped}</strong></p>
              <p>Firms created: <strong>{result.firms_created}</strong></p>
              <p>Firms matched: <strong>{result.firms_matched}</strong></p>
              {result.by_category && (
                <div className="mt-3">
                  <p className="font-medium">By Category:</p>
                  <ul className="list-disc pl-5">
                    {Object.entries(result.by_category).map(([k, v]) => (
                      <li key={k}>{k}: {v as number}</li>
                    ))}
                  </ul>
                </div>
              )}
              {result.errors?.length > 0 && (
                <div className="mt-3">
                  <p className="font-medium text-destructive">Errors (first 10):</p>
                  <ul className="list-disc pl-5 text-sm">
                    {result.errors.map((e: string, i: number) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </CRMLayout>
  );
}

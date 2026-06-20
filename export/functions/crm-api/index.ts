import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function err(message: string, status = 400) {
  return json({ error: message }, status);
}

function authorize(req: Request): boolean {
  const key = req.headers.get("x-api-key") || req.headers.get("X-API-Key");
  const expected = Deno.env.get("CRM_API_KEY");
  if (!expected || !key) return false;
  return key === expected;
}

function getSupabase() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

// ─── FIRMS ────────────────────────────────────────────────

async function handleFirms(req: Request, url: URL) {
  const sb = getSupabase();
  const method = req.method;
  const id = url.searchParams.get("id");

  if (method === "GET") {
    if (id) {
      const { data, error } = await sb.from("firms").select("*").eq("id", id).single();
      if (error) return err(error.message, 404);
      return json({ data });
    }
    const limit = Math.min(Number(url.searchParams.get("limit") || 50), 500);
    const offset = Number(url.searchParams.get("offset") || 0);
    const search = url.searchParams.get("search");
    const status = url.searchParams.get("status") || "Client";

    let query = sb.from("firms").select("*", { count: "exact" });
    if (status !== "all") query = query.eq("status", status);
    if (search) query = query.ilike("name", `%${search}%`);
    query = query.order("name").range(offset, offset + limit - 1);

    const { data, error, count } = await query;
    if (error) return err(error.message);
    return json({ data, count, limit, offset });
  }

  if (method === "POST") {
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return err("Invalid JSON body"); }
    const { name, crd, custodian, city, state, status: s, ...rest } = body as any;
    if (!name) return err("name is required");
    const { data, error } = await sb.from("firms").insert({
      name, crd: crd || "", custodian: custodian || "", city: city || "", state: state || "",
      status: s || "Client", ...rest,
    }).select().single();
    if (error) return err(error.message);
    return json({ data }, 201);
  }

  if (method === "PUT") {
    if (!id) return err("id query param required for PUT");
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return err("Invalid JSON body"); }
    delete (body as any).id;
    const { data, error } = await sb.from("firms").update(body).eq("id", id).select().single();
    if (error) return err(error.message);
    return json({ data });
  }

  if (method === "DELETE") {
    if (!id) return err("id query param required for DELETE");
    const { error } = await sb.from("firms").delete().eq("id", id);
    if (error) return err(error.message);
    return json({ success: true });
  }

  return err("Method not allowed", 405);
}

// ─── ADVISORS ─────────────────────────────────────────────

async function handleAdvisors(req: Request, url: URL) {
  const sb = getSupabase();
  const method = req.method;
  const id = url.searchParams.get("id");

  if (method === "GET") {
    if (id) {
      const { data, error } = await sb
        .from("profiles")
        .select("*, firms!profiles_firm_id_fkey(id, name, crd, status)")
        .eq("id", id)
        .single();
      if (error) return err(error.message, 404);
      return json({ data });
    }
    const limit = Math.min(Number(url.searchParams.get("limit") || 50), 500);
    const offset = Number(url.searchParams.get("offset") || 0);
    const search = url.searchParams.get("search");
    const contactType = url.searchParams.get("contact_type");

    let query = sb.from("profiles").select("*, firms!profiles_firm_id_fkey(id, name, crd, status)", { count: "exact" });
    query = query.not("firm_id", "is", null);
    if (contactType) query = query.eq("contact_type", contactType);
    if (search) query = query.ilike("full_name", `%${search}%`);
    query = query.order("full_name").range(offset, offset + limit - 1);

    const { data, error, count } = await query;
    if (error) return err(error.message);
    return json({ data, count, limit, offset });
  }

  if (method === "POST") {
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return err("Invalid JSON body"); }
    const { full_name, email, ...rest } = body as any;
    if (!full_name) return err("full_name is required");
    if (!email) return err("email is required");
    const initials = full_name.split(" ").map((w: string) => w[0]?.toUpperCase()).join("").slice(0, 2);
    const { data, error } = await sb.from("profiles").insert({
      full_name, email, avatar_initials: initials,
      contact_type: rest.contact_type || "wealth_advisor",
      ...rest,
    }).select().single();
    if (error) return err(error.message);
    return json({ data }, 201);
  }

  if (method === "PUT") {
    if (!id) return err("id query param required for PUT");
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return err("Invalid JSON body"); }
    delete (body as any).id;
    const { data, error } = await sb.from("profiles").update(body).eq("id", id).select().single();
    if (error) return err(error.message);
    return json({ data });
  }

  if (method === "DELETE") {
    if (!id) return err("id query param required for DELETE");
    const { error } = await sb.from("profiles").delete().eq("id", id);
    if (error) return err(error.message);
    return json({ success: true });
  }

  return err("Method not allowed", 405);
}

// ─── INVESTORS ────────────────────────────────────────────

async function handleInvestors(req: Request, url: URL) {
  const sb = getSupabase();
  const method = req.method;
  const id = url.searchParams.get("id");

  if (method === "GET") {
    const selectJoin = "*, firms(id, name), profiles!investors_advisor_id_fkey(id, full_name, email)";
    if (id) {
      const { data, error } = await sb.from("investors").select(selectJoin).eq("id", id).single();
      if (error) return err(error.message, 404);
      return json({ data });
    }
    const limit = Math.min(Number(url.searchParams.get("limit") || 50), 500);
    const offset = Number(url.searchParams.get("offset") || 0);
    const search = url.searchParams.get("search");
    const investorType = url.searchParams.get("investor_type");
    const firmId = url.searchParams.get("firm_id");
    const status = url.searchParams.get("status");

    let query = sb.from("investors").select(selectJoin, { count: "exact" });
    if (investorType) query = query.eq("investor_type", investorType);
    if (firmId) query = query.eq("firm_id", firmId);
    if (status) query = query.eq("status", status);
    if (search) query = query.ilike("full_name", `%${search}%`);
    query = query.order("full_name").range(offset, offset + limit - 1);

    const { data, error, count } = await query;
    if (error) return err(error.message);
    return json({ data, count, limit, offset });
  }

  if (method === "POST") {
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return err("Invalid JSON body"); }
    const { full_name, ...rest } = body as any;
    if (!full_name) return err("full_name is required");
    const { data, error } = await sb.from("investors").insert({
      full_name,
      investor_type: rest.investor_type || "direct",
      status: rest.status || "Active",
      ...rest,
    }).select().single();
    if (error) return err(error.message);
    return json({ data }, 201);
  }

  if (method === "PUT") {
    if (!id) return err("id query param required for PUT");
    let body: Record<string, unknown>;
    try { body = await req.json(); } catch { return err("Invalid JSON body"); }
    delete (body as any).id;
    const { data, error } = await sb.from("investors").update(body).eq("id", id).select().single();
    if (error) return err(error.message);
    return json({ data });
  }

  if (method === "DELETE") {
    if (!id) return err("id query param required for DELETE");
    const { error } = await sb.from("investors").delete().eq("id", id);
    if (error) return err(error.message);
    return json({ success: true });
  }

  return err("Method not allowed", 405);
}

// ─── STATEMENTS ───────────────────────────────────────────

async function handleStatements(req: Request, url: URL) {
  const sb = getSupabase();
  if (req.method !== "GET") return err("Only GET supported for statements", 405);

  const id = url.searchParams.get("id");
  const investorId = url.searchParams.get("investor_id");
  const period = url.searchParams.get("period");
  const formidiumId = url.searchParams.get("formidium_id");

  const selectJoin = "*, investors(id, full_name, email, formidium_id, firm_id)";

  if (id) {
    const { data, error } = await sb.from("client_statements").select(selectJoin).eq("id", id).single();
    if (error) return err(error.message, 404);
    return json({ data });
  }

  const limit = Math.min(Number(url.searchParams.get("limit") || 50), 500);
  const offset = Number(url.searchParams.get("offset") || 0);

  let query = sb.from("client_statements").select(selectJoin, { count: "exact" });
  if (investorId) query = query.eq("investor_id", investorId);
  if (period) query = query.eq("period", period);
  if (formidiumId) query = query.eq("formidium_id", formidiumId);
  query = query.order("period", { ascending: false }).range(offset, offset + limit - 1);

  const { data, error, count } = await query;
  if (error) return err(error.message);
  return json({ data, count, limit, offset });
}

// ─── ALLOCATIONS ──────────────────────────────────────────

async function handleAllocations(req: Request, url: URL) {
  const sb = getSupabase();
  if (req.method !== "GET") return err("Only GET supported for allocations", 405);

  const investorId = url.searchParams.get("investor_id");
  const statementId = url.searchParams.get("statement_id");

  if (!investorId && !statementId) {
    return err("investor_id or statement_id query param required");
  }

  let query = sb.from("investor_allocations").select("*");
  if (investorId) query = query.eq("investor_id", investorId);
  if (statementId) query = query.eq("statement_id", statementId);
  query = query.order("display_order");

  const { data, error } = await query;
  if (error) return err(error.message);
  return json({ data });
}

// ─── STATEMENT PDF ────────────────────────────────────────

async function handleStatementPdf(req: Request, url: URL) {
  const sb = getSupabase();
  if (req.method !== "GET") return err("Only GET supported for statement-pdf", 405);

  const id = url.searchParams.get("id");
  if (!id) return err("id query param required");

  // Look up the statement to get file_path
  const { data: stmt, error: stmtErr } = await sb
    .from("client_statements")
    .select("file_path, period, investor_id")
    .eq("id", id)
    .single();

  if (stmtErr || !stmt) return err("Statement not found", 404);

  // Download the PDF from storage
  const { data: fileData, error: dlErr } = await sb.storage
    .from("client-statements")
    .download(stmt.file_path);

  if (dlErr || !fileData) {
    return err(`PDF not found in storage: ${dlErr?.message || "unknown error"}`, 404);
  }

  // Extract a friendly filename
  const filename = stmt.file_path.split("/").pop() || "statement.pdf";

  return new Response(fileData, {
    status: 200,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
    },
  });
}

// ─── MAIN ROUTER ──────────────────────────────────────────

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (!authorize(req)) {
    return err("Unauthorized – missing or invalid X-API-Key header", 401);
  }

  const url = new URL(req.url);
  const entity = url.searchParams.get("entity");

  switch (entity) {
    case "firms":
      return handleFirms(req, url);
    case "advisors":
      return handleAdvisors(req, url);
    case "investors":
      return handleInvestors(req, url);
    case "statements":
      return handleStatements(req, url);
    case "allocations":
      return handleAllocations(req, url);
    case "statement-pdf":
      return handleStatementPdf(req, url);
    default:
      return err(
        "Missing or invalid 'entity' query param. Use: firms, advisors, investors, statements, allocations, or statement-pdf",
        400,
      );
  }
});

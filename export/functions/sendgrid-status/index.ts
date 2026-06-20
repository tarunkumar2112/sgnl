// SendGrid status: returns the configured FROM address and whether the
// sender domain is verified via SendGrid's authenticated domains API.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const SENDGRID_API_KEY = Deno.env.get("SENDGRID_API_KEY");
    const SENDGRID_FROM_EMAIL = Deno.env.get("SENDGRID_FROM_EMAIL");

    if (!SENDGRID_API_KEY) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "SENDGRID_API_KEY is not configured",
          from_email: SENDGRID_FROM_EMAIL ?? null,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const fromEmail = SENDGRID_FROM_EMAIL ?? null;
    const fromDomain = fromEmail?.split("@")[1] ?? null;

    // Authenticated (sender) domains
    const domainsRes = await fetch(
      "https://api.sendgrid.com/v3/whitelabel/domains?limit=200",
      { headers: { Authorization: `Bearer ${SENDGRID_API_KEY}` } },
    );
    const domains = domainsRes.ok ? await domainsRes.json() : [];

    // Verified single senders (fallback if no domain auth)
    const sendersRes = await fetch(
      "https://api.sendgrid.com/v3/verified_senders",
      { headers: { Authorization: `Bearer ${SENDGRID_API_KEY}` } },
    );
    const sendersJson = sendersRes.ok ? await sendersRes.json() : { results: [] };
    const senders = sendersJson?.results ?? [];

    const matchedDomain = Array.isArray(domains)
      ? domains.find((d: any) => d?.domain === fromDomain)
      : null;
    const matchedSender = senders.find(
      (s: any) => s?.from_email?.toLowerCase() === fromEmail?.toLowerCase(),
    );

    const domainVerified = !!matchedDomain?.valid;
    const senderVerified = !!matchedSender?.verified;

    return new Response(
      JSON.stringify({
        success: true,
        from_email: fromEmail,
        from_name: "KPC Private Funds",
        from_domain: fromDomain,
        domain_verified: domainVerified,
        sender_verified: senderVerified,
        verified: domainVerified || senderVerified,
        domain_record: matchedDomain
          ? {
              id: matchedDomain.id,
              domain: matchedDomain.domain,
              subdomain: matchedDomain.subdomain,
              valid: matchedDomain.valid,
              dns: matchedDomain.dns,
            }
          : null,
        sender_record: matchedSender
          ? {
              id: matchedSender.id,
              from_email: matchedSender.from_email,
              from_name: matchedSender.from_name,
              verified: matchedSender.verified,
            }
          : null,
        all_authenticated_domains: Array.isArray(domains)
          ? domains.map((d: any) => ({ domain: d.domain, valid: d.valid }))
          : [],
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});

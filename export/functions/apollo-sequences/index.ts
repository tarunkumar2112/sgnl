import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const APOLLO_API = "https://api.apollo.io/api/v1";

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
  if (!APOLLO_API_KEY) {
    return jsonResponse({ error: "APOLLO_API_KEY not configured" }, 500);
  }

  const apolloHeaders = {
    "Content-Type": "application/json",
    "X-Api-Key": APOLLO_API_KEY,
  };

  try {
    const body = await req.json();
    const { action } = body;

    // --- List sequences ---
    if (action === "list_sequences") {
      const res = await fetch(`${APOLLO_API}/emailer_campaigns/search`, {
        method: "POST",
        headers: apolloHeaders,
        body: JSON.stringify({
          per_page: 50,
          sort_by_key: "name",
          sort_ascending: true,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Apollo sequences API error [${res.status}]: ${text}`);
      }

      const data = await res.json();
      const sequences = (data.emailer_campaigns || []).map((s: any) => ({
        id: s.id,
        name: s.name,
        active: s.active,
        num_steps: s.emailer_steps?.length || 0,
        num_contacts: s.unique_scheduled || s.contacts_count || 0,
        created_at: s.created_at,
      }));

      return jsonResponse({ sequences });
    }

    // --- Activate / deactivate sequence in Apollo ---
    if (action === "activate_sequence") {
      const { apollo_sequence_id, active } = body;
      if (!apollo_sequence_id) {
        return jsonResponse({ error: "apollo_sequence_id is required" }, 400);
      }

      const updateRes = await fetch(`${APOLLO_API}/emailer_campaigns/${apollo_sequence_id}`, {
        method: "PUT",
        headers: apolloHeaders,
        body: JSON.stringify({ active: !!active }),
      });

      if (!updateRes.ok) {
        const text = await updateRes.text();
        throw new Error(`Apollo activate error [${updateRes.status}]: ${text}`);
      }

      return jsonResponse({ success: true, sequence_id: apollo_sequence_id, active: !!active });
    }

    // --- Create sequence from template (or overwrite steps on existing) ---
    if (action === "create_sequence") {
      const { name, steps, apollo_sequence_id } = body;
      if (!name) {
        return jsonResponse({ error: "name is required" }, 400);
      }

      let campaignId = apollo_sequence_id;

      // Step 1: Create campaign shell if no existing Apollo sequence
      if (!campaignId) {
        const createRes = await fetch(`${APOLLO_API}/emailer_campaigns`, {
          method: "POST",
          headers: apolloHeaders,
          body: JSON.stringify({
            name,
            permissions: "team_can_use",
            active: false,
          }),
        });

        if (!createRes.ok) {
          const text = await createRes.text();
          throw new Error(`Apollo create sequence error [${createRes.status}]: ${text}`);
        }

        const createData = await createRes.json();
        const campaign = createData.emailer_campaign || createData;
        campaignId = campaign.id;
        console.log(`Created Apollo campaign shell: ${campaignId}`);
      } else {
        console.log(`Overwriting steps on existing Apollo campaign: ${campaignId}`);
      }

      // Step 2: Fetch existing steps and delete them (for overwrite)
      if (apollo_sequence_id) {
        const fetchRes = await fetch(`${APOLLO_API}/emailer_campaigns/${campaignId}`, {
          method: "GET",
          headers: apolloHeaders,
        });
        if (fetchRes.ok) {
          const fetchData = await fetchRes.json();
          const existingSteps = (fetchData.emailer_campaign || fetchData).emailer_steps || [];
          for (const es of existingSteps) {
            if (es.id) {
              await fetch(`${APOLLO_API}/emailer_steps/${es.id}`, {
                method: "DELETE",
                headers: apolloHeaders,
              });
              console.log(`Deleted old Apollo step: ${es.id}`);
            }
          }
        }
      }

      // Step 3: Create each step individually
      const stepResults: any[] = [];
      for (let idx = 0; idx < (steps || []).length; idx++) {
        const step = steps[idx];
        const stepPayload = {
          emailer_campaign_id: campaignId,
          type: step.type || "auto_email",
          wait_time: step.wait_days || 0,
          wait_mode: "day",
          position: idx + 1,
          subject: step.subject || "",
          body: step.body || "",
        };

        const stepRes = await fetch(`${APOLLO_API}/emailer_steps`, {
          method: "POST",
          headers: apolloHeaders,
          body: JSON.stringify(stepPayload),
        });

        if (!stepRes.ok) {
          const text = await stepRes.text();
          console.error(`Failed to create step ${idx + 1}: ${text}`);
          // Fallback: try PUT on the campaign with emailer_steps array
          if (idx === 0) {
            console.log("Falling back to PUT /emailer_campaigns with emailer_steps array");
            const putRes = await fetch(`${APOLLO_API}/emailer_campaigns/${campaignId}`, {
              method: "PUT",
              headers: apolloHeaders,
              body: JSON.stringify({
                emailer_steps: (steps || []).map((s: any, i: number) => ({
                  type: s.type || "auto_email",
                  wait_time: s.wait_days || 0,
                  wait_mode: "day",
                  position: i + 1,
                  subject: s.subject || "",
                  body: s.body || "",
                })),
              }),
            });
            if (!putRes.ok) {
              const putText = await putRes.text();
              console.error(`PUT fallback also failed: ${putText}`);
            } else {
              console.log("PUT fallback succeeded");
            }
            break;
          }
        } else {
          const stepData = await stepRes.json();
          stepResults.push(stepData);
          console.log(`Created Apollo step ${idx + 1}: ${stepData.emailer_step?.id || "ok"}`);
        }
      }

      return jsonResponse({
        success: true,
        sequence_id: campaignId,
        sequence_name: name,
        steps_created: stepResults.length,
      });
    }

    // --- Enroll contact into sequence ---
    if (action === "enroll") {
      const { sequence_id, contact_email, contact_name } = body;
      if (!sequence_id || !contact_email) {
        return jsonResponse({ error: "sequence_id and contact_email are required" }, 400);
      }

      // Fetch the user's Apollo email account to use for sending
      const emailAccountRes = await fetch(`${APOLLO_API}/emailer_campaigns/${sequence_id}`, {
        method: "GET",
        headers: apolloHeaders,
      });
      let sendEmailAccountId: string | null = null;
      if (emailAccountRes.ok) {
        const campaignData = await emailAccountRes.json();
        const campaign = campaignData.emailer_campaign || campaignData;
        // Use the campaign's existing email account if set
        sendEmailAccountId = campaign.send_email_from_email_account_id || null;
      }

      // If no email account on the campaign, fetch user's email accounts
      if (!sendEmailAccountId) {
        const acctRes = await fetch(`${APOLLO_API}/email_accounts`, {
          method: "GET",
          headers: apolloHeaders,
        });
        if (acctRes.ok) {
          const acctData = await acctRes.json();
          const accounts = acctData.email_accounts || [];
          const active = accounts.find((a: any) => a.active);
          sendEmailAccountId = active?.id || accounts[0]?.id || null;
        }
      }

      if (!sendEmailAccountId) {
        return jsonResponse({ error: "No active email account found in Apollo. Please connect an email account in Apollo first." }, 400);
      }

      // Search for contact in Apollo
      const searchRes = await fetch(`${APOLLO_API}/contacts/search`, {
        method: "POST",
        headers: apolloHeaders,
        body: JSON.stringify({ q_keywords: contact_email, per_page: 1 }),
      });

      let apolloContactId: string | null = null;

      if (searchRes.ok) {
        const searchData = await searchRes.json();
        const match = (searchData.contacts || []).find(
          (c: any) => c.email?.toLowerCase() === contact_email.toLowerCase()
        );
        if (match) apolloContactId = match.id;
      }

      // Create contact if not found
      if (!apolloContactId) {
        const nameParts = (contact_name || "").split(" ");
        const createRes = await fetch(`${APOLLO_API}/contacts`, {
          method: "POST",
          headers: apolloHeaders,
          body: JSON.stringify({
            first_name: nameParts[0] || "",
            last_name: nameParts.slice(1).join(" ") || "",
            email: contact_email,
          }),
        });

        if (!createRes.ok) {
          const text = await createRes.text();
          throw new Error(`Apollo create contact error [${createRes.status}]: ${text}`);
        }

        const createData = await createRes.json();
        apolloContactId = createData.contact?.id;
      }

      if (!apolloContactId) {
        throw new Error("Could not find or create Apollo contact");
      }

      // Add to sequence with email account
      const enrollRes = await fetch(
        `${APOLLO_API}/emailer_campaigns/${sequence_id}/add_contact_ids`,
        {
          method: "POST",
          headers: apolloHeaders,
          body: JSON.stringify({
            emailer_campaign_id: sequence_id,
            contact_ids: [apolloContactId],
            send_email_from_email_account_id: sendEmailAccountId,
          }),
        }
      );

      if (!enrollRes.ok) {
        const text = await enrollRes.text();
        throw new Error(`Apollo enroll error [${enrollRes.status}]: ${text}`);
      }

      const enrollData = await enrollRes.json();

      return jsonResponse({
        success: true,
        apollo_contact_id: apolloContactId,
        contacts_added: enrollData.contacts?.length || 1,
      });
    }

    // --- Sync enrollment statuses ---
    if (action === "sync_status") {
      const { enrollments } = body;
      if (!enrollments?.length) {
        return jsonResponse({ error: "enrollments array is required" }, 400);
      }

      const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
      const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

      const results: any[] = [];

      for (const enrollment of enrollments) {
        const { id: enrollmentId, sequence_id, apollo_contact_id } = enrollment;
        if (!sequence_id || !apollo_contact_id) continue;

        try {
          const contactRes = await fetch(`${APOLLO_API}/contacts/${apollo_contact_id}`, {
            method: "GET",
            headers: apolloHeaders,
          });

          if (!contactRes.ok) {
            const text = await contactRes.text();
            results.push({ enrollmentId, error: `Apollo API error [${contactRes.status}]: ${text}` });
            continue;
          }

          const contactData = await contactRes.json();
          const contact = contactData.contact || {};

          const seqState = (contact.emailer_campaign_ids || []).includes(sequence_id)
            ? "active"
            : "finished";

          const update: Record<string, any> = {
            status: seqState,
            emails_sent: contact.email_sent_count || 0,
            emails_opened: contact.email_open_count || 0,
            emails_replied: contact.email_replied_count || 0,
            last_synced_at: new Date().toISOString(),
          };

          await supabase
            .from("apollo_enrollments")
            .update(update)
            .eq("id", enrollmentId);

          results.push({ enrollmentId, ...update });
        } catch (e) {
          results.push({ enrollmentId, error: e instanceof Error ? e.message : String(e) });
        }
      }

      return jsonResponse({ success: true, results });
    }

    // --- Push contacts to Apollo (no sequence) ---
    if (action === "push_contacts") {
      const { contacts } = body;
      if (!contacts?.length) {
        return jsonResponse({ error: "contacts array is required" }, 400);
      }

      const results: any[] = [];
      let created = 0;
      let existing = 0;

      for (const contact of contacts) {
        const { email, name, title, firm_name, linkedin_url } = contact;
        if (!email) { results.push({ email, error: "missing email" }); continue; }

        try {
          // Search for existing contact
          const searchRes = await fetch(`${APOLLO_API}/contacts/search`, {
            method: "POST",
            headers: apolloHeaders,
            body: JSON.stringify({ q_keywords: email, per_page: 1 }),
          });

          let apolloContactId: string | null = null;

          if (searchRes.ok) {
            const searchData = await searchRes.json();
            const match = (searchData.contacts || []).find(
              (c: any) => c.email?.toLowerCase() === email.toLowerCase()
            );
            if (match) {
              apolloContactId = match.id;
              existing++;
              results.push({ email, apollo_contact_id: apolloContactId, status: "existing" });
              continue;
            }
          }

          // Create new contact
          const nameParts = (name || "").split(" ");
          const createRes = await fetch(`${APOLLO_API}/contacts`, {
            method: "POST",
            headers: apolloHeaders,
            body: JSON.stringify({
              first_name: nameParts[0] || "",
              last_name: nameParts.slice(1).join(" ") || "",
              email,
              title: title || undefined,
              organization_name: firm_name || undefined,
              linkedin_url: linkedin_url || undefined,
            }),
          });

          if (!createRes.ok) {
            const text = await createRes.text();
            results.push({ email, error: `Apollo create error [${createRes.status}]: ${text}` });
            continue;
          }

          const createData = await createRes.json();
          apolloContactId = createData.contact?.id;
          created++;
          results.push({ email, apollo_contact_id: apolloContactId, status: "created" });
        } catch (e) {
          results.push({ email, error: e instanceof Error ? e.message : String(e) });
        }
      }

      return jsonResponse({ success: true, created, existing, total: contacts.length, results });
    }

    return jsonResponse(
      { error: "Unknown action. Use 'list_sequences', 'create_sequence', 'enroll', 'sync_status', or 'push_contacts'." },
      400
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("Apollo sequences error:", msg);
    return jsonResponse({ error: msg }, 500);
  }
});

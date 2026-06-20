## Update `/collateral/tech-stack` to v2 (MCP Agent Layer)

Single file edit: `src/pages/collateral/TechStack.tsx`. Reflect the v2 PDF while keeping FinTRX & Shovels, adding MCP both inline and as a dedicated section, and replacing Inngest with MCP for orchestration.

### Current column (left) — refresh tags/copy to match v2

- User / Browser — `LOVABLE HOST`
- Lovable AI Gateway — `DEPENDENCY` · single point of failure
- Supabase / Postgres — `NOT OWNED` · no env separation
- Supabase Auth / Edge Functions — `INCOMPLETE` · no RLS, MFA, audit log, RBAC
- SendGrid — `WORKS TODAY` · firm key
- Apollo API — `WORKS TODAY` · basic enrichment
- OpenAI (via Lovable Gateway) — `NOT FIRM KEY` · no logging
- No CI/CD · Monitoring · SSO · Audit — `MISSING`

(Drops the standalone "No Orchestration Layer" row; orchestration concern is rolled into MCP/Agent story in completed column.)

### Completed column (right) — restructured rows

1. User / Browser — Ask SGNL Interface — `FIRM OWNED` (SSO/OIDC · MFA · custom domain)
2. GitHub Actions → Vercel / Render — `INDEPENDENT` (Vault/Doppler · per-env)
3. Supabase / Postgres + Realtime (Firm-Owned) — `3 ENVS` (RLS · audit trigger · pgvector Phase 2)
4. Supabase Auth + Edge Functions — `HARDENED` (SSO/OIDC · MFA · RBAC 4 roles · immutable audit · PII encryption)
5. **Core Integrations** — `CORE` — SendGrid (out) · Apollo (in) · FinTRX (in) · Shovels (in) · Google WS (both) · Supabase Realtime (both)
6. **Extended Integrations** — `PHASED` — Apify (in, post-review) · Webhook Bus (out, HMAC-signed) · OpenAI Embed (pgvector / RAG Phase 2)
7. OpenAI + Anthropic (Firm-Owned Keys — Direct) — `MULTI-MODEL` (GPT extract/score · Claude long-context · per-task routing · fallback)
8. **MCP Agent Layer** inline summary card — `AGENT LAYER` (Claude orchestrates multi-step · entitlements at tool boundary · every call audit-logged)
9. Sentry · Admin Panel · Subprocessor Register · 17a-4 Audit Archive — `PILOT READY`

(Inngest row removed per your direction; MCP replaces orchestration narrative.)

### New dedicated section: "Agent Layer — Model Context Protocol"

Placed below the two columns, above "Why this stack". Dark navy panel matching hero. Contains:

- **Subhead:** "MCP (Anthropic) — Claude orchestrates Supabase, enrichment, outreach and search as tools. Entitlements enforced at the tool boundary. Every call audit-logged."
- **MCP Tool chips (6):** `query_contacts` · `enrich_contact` · `draft_outreach` · `search_signals` · `log_activity` · `score_contact`
- **Two side-by-side cards:**
  - **AI — User-Triggered** badge `HUMAN INIT` — draft-outreach · campaign-copy · contact-summary · build-segment
  - **AI — Auto / Event-Triggered** badge `GATED` — score-contact on INSERT · activity-summary on log · human gate on write actions

### "Why this stack" copy update

Replace the Inngest paragraph with an MCP paragraph:

> **Agent layer with guardrails.** MCP exposes Supabase, enrichment, outreach, and search as discrete tools that Claude orchestrates across multi-step plans. Entitlements are enforced at the tool boundary and every call is audit-logged — write actions remain behind a human gate.

Keep the "Unified pipeline" paragraph but update the integration list to: SendGrid, Apollo, FinTRX, Shovels, Google Workspace, Apify, plus Supabase Realtime.

### Legend additions

Add two new swatches:
- Purple/indigo chip — **Agent layer (MCP)**
- Slate chip — **Human gate required**

### Footer

Bump version string to `SGNL CRM · Technical Requirements v2.0 · MCP = Model Context Protocol (Anthropic)`.

### Notes / open comments back to you

- v2 PDF lists "Webhook Bus" as an integration; I'm placing it under Extended (phased). If you'd rather show it under platform/ops with Sentry, flag and I'll move.
- "OpenAI Embed (pgvector)" is shown as a *phased integration* per the PDF, while the main AI row still mentions OpenAI+Anthropic for chat/extraction — keeping both since they're different concerns (embedding pipeline vs chat models).
- Inngest is being removed even though it was previously surfaced as the durability story. MCP doesn't itself provide retries/dead-letter queues — if you want that capability narrative preserved, we should add a small "Durability" note under MCP (e.g. Supabase edge function queue + retries) so reviewers don't ask "what handles retries?".

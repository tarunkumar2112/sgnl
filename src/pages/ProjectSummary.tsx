import { useEffect } from "react";

const ProjectSummary = () => {
  useEffect(() => {
    document.title = "Signl IR — Project Summary";
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white text-black print:p-4" style={{ fontFamily: "Georgia, serif" }}>
      <style>{`
        @media print {
          body { background: white; }
          .no-print { display: none !important; }
        }
        h1 { font-size: 28px; font-weight: 700; margin-bottom: 4px; }
        h2 { font-size: 20px; font-weight: 700; margin-top: 32px; margin-bottom: 12px; border-bottom: 2px solid #1a1a1a; padding-bottom: 4px; }
        h3 { font-size: 16px; font-weight: 700; margin-top: 20px; margin-bottom: 8px; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px; }
        th, td { border: 1px solid #ccc; padding: 6px 10px; text-align: left; }
        th { background: #f0f0f0; font-weight: 600; }
        p, li { font-size: 14px; line-height: 1.6; }
        ul { padding-left: 20px; }
        .badge { display: inline-block; background: #e8e8e8; border-radius: 4px; padding: 1px 6px; font-size: 12px; font-family: monospace; }
        .page-break { page-break-before: always; }
      `}</style>

      <button
        onClick={() => window.print()}
        className="no-print fixed top-4 right-4 bg-black text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-gray-800 transition"
      >
        Print / Save as PDF
      </button>

      <h1>Signl IR — Project Summary</h1>
      <p style={{ color: "#666", fontSize: "13px" }}>Prepared for Integrations Team · {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>

      {/* SECTION 1: STACK */}
      <h2>1. Technology Stack</h2>
      <table>
        <tbody>
          <tr><th>Frontend</th><td>React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui</td></tr>
          <tr><th>Backend</th><td>Supabase — PostgreSQL, Auth, Edge Functions, RLS</td></tr>
          <tr><th>State Management</th><td>React Context (Team, Activity) + TanStack React Query</td></tr>
          <tr><th>Drag & Drop</th><td>@hello-pangea/dnd</td></tr>
          <tr><th>Validation</th><td>Zod schemas</td></tr>
          <tr><th>Charts</th><td>Recharts</td></tr>
        </tbody>
      </table>

      {/* SECTION 2: DATABASE */}
      <h2>2. Database Schema</h2>
      <table>
        <thead>
          <tr><th>Table</th><th>Purpose</th><th>Key Fields</th></tr>
        </thead>
        <tbody>
          <tr><td><span className="badge">profiles</span></td><td>Team member identities</td><td>id, user_id (auth), full_name, email, role, avatar_initials</td></tr>
          <tr><td><span className="badge">deals</span></td><td>Pipeline / sales tracking</td><td>firm_name, advisor_name, fund, amount, stage, probability, owner_id, archived_at</td></tr>
          <tr><td><span className="badge">distributions</span></td><td>Collateral sent to advisors</td><td>product_name, advisor_name, firm_name, sent_by, reviewed_by, review_notes</td></tr>
          <tr><td><span className="badge">compliance_attestations</span></td><td>Policy sign-off records</td><td>profile_id, policy_key, policy_title, attested_at</td></tr>
          <tr><td><span className="badge">audit_log</span></td><td>Immutable change history</td><td>table_name, record_id, action, old_data, new_data</td></tr>
        </tbody>
      </table>

      {/* SECTION 3: SECURITY */}
      <h2>3. Security & RLS</h2>
      <ul>
        <li>All tables have <strong>Row-Level Security</strong> enabled</li>
        <li><strong>Audit trigger</strong> (<code>audit_trigger_fn</code>) captures INSERT/UPDATE/DELETE across tables</li>
        <li><strong>Anti-deletion</strong>: Records are soft-deleted (archived), not removed</li>
        <li><strong>Superuser check</strong> (<code>is_superuser()</code>) gates distribution reviews</li>
        <li>Deals: owners can update; creators can insert; all authenticated can read</li>
        <li>Profiles: users manage only their own; all authenticated can read</li>
      </ul>

      <h3>Database Functions</h3>
      <table>
        <thead><tr><th>Function</th><th>Type</th><th>Purpose</th></tr></thead>
        <tbody>
          <tr><td><code>update_updated_at_column()</code></td><td>Trigger</td><td>Auto-timestamps on updates</td></tr>
          <tr><td><code>audit_trigger_fn()</code></td><td>SECURITY DEFINER</td><td>Immutable audit logger</td></tr>
          <tr><td><code>is_superuser()</code></td><td>SECURITY DEFINER</td><td>Role-based access gate for CCO</td></tr>
        </tbody>
      </table>

      <h3>Secrets Configured</h3>
      <p><code>SUPABASE_URL</code>, <code>SUPABASE_PUBLISHABLE_KEY</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code>, <code>SUPABASE_DB_URL</code>, <code>OPENAI_API_KEY</code></p>

      {/* SECTION 4: FRONTEND */}
      <div className="page-break" />
      <h2>4. Frontend Architecture</h2>

      <h3>Routes (12 pages)</h3>
      <table>
        <thead><tr><th>Route</th><th>Page</th><th>Key Feature</th></tr></thead>
        <tbody>
          <tr><td><code>/</code></td><td>Dashboard</td><td>Activity feed, KPIs</td></tr>
          <tr><td><code>/firms</code></td><td>Firms</td><td>Firm directory with search/filter</td></tr>
          <tr><td><code>/advisors</code></td><td>Advisors</td><td>Advisor contacts</td></tr>
          <tr><td><code>/pipeline</code></td><td>Pipeline</td><td>Kanban + table view, inline editing</td></tr>
          <tr><td><code>/intel</code></td><td>Intel</td><td>Market intelligence</td></tr>
          <tr><td><code>/overview</code></td><td>Overview</td><td>Portfolio analytics</td></tr>
          <tr><td><code>/tasks</code></td><td>Tasks</td><td>Task management</td></tr>
          <tr><td><code>/products</code></td><td>Product Library</td><td>Prism sync, collateral</td></tr>
          <tr><td><code>/team</code></td><td>Team Management</td><td>Roles, data sharing</td></tr>
          <tr><td><code>/compliance</code></td><td>Compliance</td><td>Oversight dashboard</td></tr>
          <tr><td><code>/compliance-manual</code></td><td>Compliance Manual</td><td>Policy handbook + attestations</td></tr>
          <tr><td><code>/settings</code></td><td>Settings</td><td>App configuration</td></tr>
        </tbody>
      </table>

      <h3>Key Features</h3>
      <ul>
        <li><strong>Pipeline:</strong> Kanban + table view, drag-and-drop, inline editing, currency validation</li>
        <li><strong>Product Library:</strong> Prism sync mapping (prism_external_id, lastSyncedAt, prismStatus), inactive auto-hiding</li>
        <li><strong>Compliance Manual:</strong> Accordion policy handbook, search with highlighting, attestation logging to DB</li>
        <li><strong>Team Management:</strong> Multi-role hierarchy (Admin/Senior/Junior/Superuser), data ownership, bulk reassign</li>
        <li><strong>Global Search:</strong> Cmd+K command palette — Firms, Advisors, Products</li>
        <li><strong>Distribution Tracking:</strong> Collateral logging with supervisory sign-off</li>
      </ul>

      <h3>Data Validation (Zod)</h3>
      <table>
        <thead><tr><th>Field</th><th>Rule</th></tr></thead>
        <tbody>
          <tr><td>CRD Number</td><td>4–8 digit numeric only</td></tr>
          <tr><td>Currency/Amount</td><td>$5M, $500K format</td></tr>
          <tr><td>Email</td><td>Standard email pattern</td></tr>
          <tr><td>Phone</td><td>US phone format</td></tr>
        </tbody>
      </table>

      {/* SECTION 5: INTEGRATION LINKS */}
      <div className="page-break" />
      <h2>5. Integration Links to Build (Phase 2)</h2>
      <table>
        <thead><tr><th>#</th><th>Link</th><th>Direction</th><th>Priority</th><th>Touch Point</th></tr></thead>
        <tbody>
          <tr><td>1</td><td><strong>Prism Product Sync</strong></td><td>Inbound</td><td>High</td><td>products.prism_external_id, prismStatus</td></tr>
          <tr><td>2</td><td><strong>Advisor/Firm Data Ingest</strong></td><td>Inbound</td><td>High</td><td>deals.firm_name, advisor_name, CRD validation</td></tr>
          <tr><td>3</td><td><strong>Deal Stage Webhook</strong></td><td>Outbound</td><td>Medium</td><td>deals.stage change triggers</td></tr>
          <tr><td>4</td><td><strong>Distribution Notifications</strong></td><td>Outbound</td><td>Medium</td><td>distributions insert events</td></tr>
          <tr><td>5</td><td><strong>Compliance Report Export</strong></td><td>Outbound</td><td>Medium</td><td>audit_log + compliance_attestations</td></tr>
          <tr><td>6</td><td><strong>User Auth / SSO</strong></td><td>Inbound</td><td>High</td><td>Auth layer → profiles provisioning</td></tr>
        </tbody>
      </table>

      <h3>Integration Architecture</h3>
      <div style={{ border: "1px solid #ccc", borderRadius: 8, padding: 20, margin: "12px 0", fontSize: 13, lineHeight: 2, fontFamily: "monospace", background: "#fafafa" }}>
        <pre style={{ whiteSpace: "pre-wrap" }}>{`
┌─────────────────────┐     ┌──────────────────────────┐     ┌─────────────────────┐
│  EXTERNAL SYSTEMS   │     │     EDGE FUNCTIONS       │     │    Signl IR DB       │
│                     │     │     (Integration Layer)   │     │                     │
│  Prism Platform ────┼──►──┤  Link 1: Product Sync  ──┼──►──┤  products           │
│  Custodian/Admin ───┼──►──┤  Link 2: Firm Ingest   ──┼──►──┤  deals / advisors   │
│  Email Provider ◄───┼──◄──┤  Link 3: Stage Webhook ──┼──◄──┤  deals.stage        │
│  Compliance Svc ◄───┼──◄──┤  Link 4: Dist. Notify  ──┼──◄──┤  distributions      │
│  Compliance Svc ◄───┼──◄──┤  Link 5: Report Export ──┼──◄──┤  audit_log          │
│  SSO / OAuth ───────┼──►──┤  Link 6: Auth / SSO    ──┼──►──┤  profiles            │
└─────────────────────┘     └──────────────────────────┘     └─────────────────────┘
        `}</pre>
      </div>

      <h2>6. Mock Data Files (to Replace with Live APIs)</h2>
      <table>
        <thead><tr><th>File</th><th>Contains</th></tr></thead>
        <tbody>
          <tr><td><code>src/data/mockData.ts</code></td><td>Firms, Advisors, Deals, Activities</td></tr>
          <tr><td><code>src/data/products.ts</code></td><td>Products, Fund strategies, Prism metadata</td></tr>
        </tbody>
      </table>

      <div style={{ marginTop: 40, paddingTop: 16, borderTop: "1px solid #ccc", fontSize: 12, color: "#888" }}>
        <p>Generated by Signl IR · Signl IR · {new Date().toISOString()}</p>
      </div>
    </div>
  );
};

export default ProjectSummary;

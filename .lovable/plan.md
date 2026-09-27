# Botify admin command center (full spec, v1)

A secure admin area at `/admin` with all 10 sections from the spec. Shopify data is always live. CJ, Trendsi, the restock job, the Slack watch and the agents keep running outside this app; they report in through secure endpoints. Until something reports in, its value shows as "Unknown" or "Unavailable", never zero or made-up data.

## What you'll get

- **Admin-only access**: only accounts with the admin role can get in. The existing Draft review and Product editor pages stay and move into the new menu.
- **Left menu on desktop, drawer on mobile**: Overview, Picks inbox, Catalog, Restock runs, Suppliers, Agents & Slack, Alerts, Activity log, Automation & policies, Settings. The header has search, a last-sync time, an alert count and your account menu.
- **Overview**: status strip (Shopify, CJ, Trendsi, Slack watch, last run, critical alerts), live KPI cards with timestamps, a priority action queue, a timeline of events, and 5 charts with date ranges.
- **Picks inbox**: 9 status tabs, pick cards with CJ/Trendsi matches side by side, and actions: approve/reject, pick a supplier, duplicate check against Shopify, quality checks, send to listing, retry, archive. There is no buy button.
- **Listing**: approved picks become Shopify products that go Active after quality gates pass. This follows the Botify-only publish rule. Duplicates and branded/adult/unsafe items get rejected and raise an alert.
- **Catalog**: live Shopify table with filters, search, a detail drawer with variants and inventory, internal notes, and "Open in Shopify". Any change asks you to confirm first and gets logged.
- **Restock runs**: run history and details reported by your outside job, plus Pause/Resume/Cancel/Retry/Run-now requests. These controls only record a request for the outside job to pick up. They're labelled that way and don't pretend the schedule changed.
- **Suppliers**: CJ and Trendsi cards. Trendsi shows its current blocker (the free plan only allows one store, and another dev store holds that slot) with a "Recheck" button. Nothing is ever disconnected from here.
- **Agents & Slack**: cards for Trendspotter, GB, Muse and Cody with their limits. An agent only shows as online if it has actually checked in. The Slack watch panel shows a pass/fail scope checklist and never shows the token.
- **Alerts**: Critical/High/Medium/Low. You can acknowledge, assign, resolve (a note is required) and reopen.
- **Activity log**: a permanent record of every important action, with filters and CSV export (secrets are never included).
- **Policies**: publish mode, purchase approval, duplicate and unsafe-item rules, with version history. Edits show a before/after comparison and need your confirmation. There's no margin formula until you give me one.

## Rules the backend enforces (not just the screens)

- A purchase can only be requested. It stays blocked until you approve that specific purchase, and nothing in v1 actually places an order or charges a card.
- Every write gets logged: who did it, what changed, before and after, and the result.
- Any failure, stale connection or policy clash creates an alert.

## After this is built, you'll need to

- Give each outside system (Trendspotter/GB/Muse, the restock job, the Slack watch) its own intake key. I'll create these; you paste them into those systems.
- Add the `SLACK_BOT_TOKEN` secret if it isn't there yet.

## Technical details

- **Database**: new tables for integrations, agent_actors, trend_picks (unique on source+external_id), supplier_matches, quality_checks, listing_jobs, product_snapshots, restock_runs, run_events, alerts, activity_log (insert-only, no update/delete), policies (versioned), purchase_requests, control_requests, slack_watch_status, and product_notes. Every table gets GRANTs and RLS limited to admins via `has_role`. Roles stay in `user_roles`: the spec asks for roles on profiles, which is unsafe, so I won't do that. The existing `profiles` table is left as is.
- **Edge functions**:
  - `ops-intake`: HMAC-signed with a per-source secret, uses an idempotency key, validated with Zod. Handles picks, run reports, heartbeats and Slack watch status.
  - `ops-admin`: admin JWT plus has_role. Handles every dashboard action and writes to the audit log.
  - `listing-admin`: extended to create a listing from a pick through the Shopify Admin API, plus catalog and order summaries.
- **Front end**: `src/pages/admin/*` with a shared `AdminLayout` (shadcn Sidebar), React Query and recharts, using the existing Night Market tokens.
- **Existing pages**: the `/admin/listings` and `/admin/products` routes stay the same. The public storefront isn't touched.
- **AGENTS.md**: I'll add the ops architecture rule.

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export async function opsCall<T = any>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("ops-admin", { body });
  if (error) {
    const ctx = (error as any).context;
    const msg = ctx?.json ? (await ctx.json().catch(() => null))?.error : null;
    throw new Error(msg ?? error.message);
  }
  return data as T;
}

type Tbl = "integrations" | "agent_actors" | "trend_picks" | "supplier_matches" | "quality_checks" | "listing_jobs" | "restock_runs" | "run_events" | "alerts" | "activity_log" | "policies" | "purchase_requests" | "control_requests" | "slack_watch_status" | "slack_events" | "product_notes";

export function useOpsTable<T = any>(table: Tbl, opts: { select?: string; order?: string; asc?: boolean; limit?: number } = {}) {
  return useQuery({
    queryKey: ["ops", table, opts],
    queryFn: async () => {
      let q = supabase.from(table).select(opts.select ?? "*");
      if (opts.order) q = q.order(opts.order, { ascending: !!opts.asc });
      const { data, error } = await q.limit(opts.limit ?? 500);
      if (error) throw error;
      return data as T[];
    },
    refetchInterval: 30_000,
  });
}

export function useShopifyOverview() {
  return useQuery({ queryKey: ["ops", "shopify_overview"], queryFn: () => opsCall({ action: "shopify_overview" }), refetchInterval: 120_000, retry: false });
}

export const ago = (t?: string | null) => {
  if (!t) return "never";
  const s = Math.round((Date.now() - new Date(t).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
};
export const when = (t?: string | null) => (t ? new Date(t).toLocaleString() : "—");

const tone: Record<string, string> = {
  healthy: "border-primary text-primary", complete: "border-primary text-primary", active: "border-primary text-primary", pass: "border-primary text-primary", approved: "border-primary text-primary", resolved: "border-primary text-primary", online: "border-primary text-primary", ok: "border-primary text-primary", done: "border-primary text-primary",
  degraded: "border-highlight text-highlight", partial: "border-highlight text-highlight", stale: "border-highlight text-highlight", medium: "border-highlight text-highlight", needs_data: "border-highlight text-highlight", acknowledged: "border-highlight text-highlight", pending: "border-highlight text-highlight", requested: "border-highlight text-highlight", listing: "border-highlight text-highlight", running: "border-highlight text-highlight",
  blocked: "border-destructive text-destructive", failed: "border-destructive text-destructive", disconnected: "border-destructive text-destructive", critical: "border-destructive text-destructive", high: "border-destructive text-destructive", fail: "border-destructive text-destructive", rejected: "border-destructive text-destructive", error: "border-destructive text-destructive", overdue: "border-destructive text-destructive", open: "border-destructive text-destructive",
};
export const Pill = ({ v, className }: { v?: string | null; className?: string }) => (
  <span className={cn("inline-block border px-2 py-0.5 text-[11px] uppercase tracking-wider whitespace-nowrap", tone[v ?? ""] ?? "border-border text-muted-foreground", className)}>
    {(v ?? "unknown").replace(/_/g, " ")}
  </span>
);

export const Card = ({ title, children, className, action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) => (
  <section className={cn("border border-border bg-surface p-4 md:p-5", className)}>
    {(title || action) && (
      <div className="mb-3 flex items-center justify-between gap-2">
        {title && <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{title}</h2>}
        {action}
      </div>
    )}
    {children}
  </section>
);

export const PageTitle = ({ title, sub }: { title: string; sub?: string }) => (
  <div className="mb-6">
    <h1 className="font-display text-3xl md:text-4xl">{title}</h1>
    {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
  </div>
);

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{children}</p>;

export const Unavailable = ({ reason }: { reason?: string }) => (
  <span className="text-sm text-muted-foreground" title={reason}>Unavailable{reason ? ` — ${reason.slice(0, 80)}` : ""}</span>
);

export function csv(rows: Record<string, unknown>[], name: string) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${(typeof v === "object" && v !== null ? JSON.stringify(v) : String(v ?? "")).replace(/"/g, '""')}"`;
  const body = [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: "text/csv" }));
  a.download = name;
  a.click();
}

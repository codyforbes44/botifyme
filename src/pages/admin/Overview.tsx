import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ago, Card, Empty, PageTitle, Pill, Unavailable, useOpsTable, useShopifyOverview, when } from "@/lib/ops";
import { Button } from "@/components/ui/button";

const days = (n: number) => [...Array(n)].map((_, i) => new Date(Date.now() - (n - 1 - i) * 864e5).toISOString().slice(0, 10));
const sevRank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

const Kpi = ({ label, v, sub }: { label: string; v: React.ReactNode; sub?: string }) => (
  <Card><p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p><div className="mt-2 font-display text-3xl">{v}</div>{sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}</Card>
);

const Overview = () => {
  const sh = useShopifyOverview();
  const ints = useOpsTable("integrations");
  const runs = useOpsTable("restock_runs", { order: "created_at", limit: 50 });
  const alerts = useOpsTable("alerts", { order: "last_seen" });
  const picks = useOpsTable("trend_picks", { select: "id,status" });
  const jobs = useOpsTable("listing_jobs", { order: "created_at" });
  const slack = useOpsTable("slack_watch_status");
  const log = useOpsTable("activity_log", { order: "at", limit: 25 });
  const [range, setRange] = useState(30);

  const d = sh.data as any;
  const get = (k: string) => d?.[k];
  const val = (k: string, f: (v: any) => React.ReactNode = (v) => v) => sh.isLoading ? "…" : sh.error ? <Unavailable reason={(sh.error as Error).message} /> : get(k)?.ok ? f(get(k).value) : <Unavailable reason={get(k)?.reason} />;

  const orders: { at: string; amount: number; currency: string }[] = get("orders")?.ok ? get("orders").value : [];
  const sum = (n: number) => { const c = Date.now() - n * 864e5; const o = orders.filter((x) => new Date(x.at).getTime() >= c); return `${o.length} · ${o.reduce((s, x) => s + x.amount, 0).toFixed(2)} ${o[0]?.currency ?? ""}`; };
  const chart = useMemo(() => days(range).map((day) => {
    const o = orders.filter((x) => x.at.slice(0, 10) === day);
    const added = get("recent_products")?.ok ? get("recent_products").value.filter((p: any) => p.createdAt.slice(0, 10) === day) : [];
    const j = (jobs.data ?? []).filter((x: any) => (x.completed_at ?? x.created_at).slice(0, 10) === day);
    return { day: day.slice(5), sales: +o.reduce((s, x) => s + x.amount, 0).toFixed(2), orders: o.length,
      restock: added.filter((p: any) => !p.tags.some((t: string) => t.startsWith("source:"))).length, picks: added.filter((p: any) => p.tags.some((t: string) => t.startsWith("source:"))).length,
      ok: j.filter((x: any) => x.status === "active").length, failed: j.filter((x: any) => x.status === "failed").length };
  }), [range, orders, d, jobs.data]);

  const int = (p: string) => ints.data?.find((i) => i.provider === p);
  const lastRun = runs.data?.[0];
  const open = (alerts.data ?? []).filter((a) => a.status !== "resolved").sort((a, b) => sevRank[a.severity] - sevRank[b.severity]);
  const strip = [
    ["Shopify", int("shopify")?.status, "/admin/suppliers"], ["CJ", int("cj")?.status, "/admin/suppliers"], ["Trendsi", int("trendsi")?.status, "/admin/suppliers"],
    ["Slack watch", slack.data?.[0] ? (slack.data[0].last_error ? "degraded" : (Date.now() - new Date(slack.data[0].last_poll_at ?? 0).getTime() > 15 * 60e3 ? "stale" : "healthy")) : "unknown", "/admin/agents"],
    ["Last restock run", lastRun?.status ?? "unknown", "/admin/runs"], ["Critical alerts", open.filter((a) => a.severity === "critical").length ? "critical" : "healthy", "/admin/alerts"],
  ];
  const awaiting = picks.data ? picks.data.filter((p) => ["new", "needs_data", "gb_approved", "ready_to_list"].includes(p.status)).length : "…";
  const failedJobs = jobs.data ? jobs.data.filter((j: any) => ["failed", "blocked"].includes(j.status)).length : "…";

  const axis = { stroke: "hsl(var(--muted-foreground))", fontSize: 11 };
  const tip = { contentStyle: { background: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: 0 } };
  const empty = (k: string[]) => chart.every((r: any) => k.every((x) => !r[x]));

  return (
    <>
      <PageTitle title="Overview" sub={d?.fetched_at ? `Shopify data fetched ${ago(d.fetched_at)}${d.via === "storefront" ? " · via storefront (admin token offline)" : ""}` : "Loading live data…"} />
      <div className="mb-6 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
        {strip.map(([l, s, to]) => (
          <Link key={l} to={to!} className="border border-border bg-surface p-3 hover:border-primary"><p className="text-xs text-muted-foreground">{l}</p><Pill v={s} className="mt-1.5" /></Link>
        ))}
      </div>
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Active Shopify products" v={val("active_products")} />
        <Kpi label="Added last 24h" v={val("added_24h")} />
        <Kpi label="Low / out of stock" v={val("stock", (s) => `${s.low} / ${s.out}`)} sub={get("stock")?.ok ? `of ${get("stock").value.tracked} tracked products` : undefined} />
        <Kpi label="Picks awaiting action" v={awaiting} sub={`Listing jobs failed or blocked: ${failedJobs}`} />
        <Kpi label="Orders · sales today" v={val("orders", () => sum(1))} />
        <Kpi label="Orders · sales 7 days" v={val("orders", () => sum(7))} />
        <Kpi label="Orders · sales 30 days" v={val("orders", () => sum(30))} />
        <Kpi label="Open alerts" v={alerts.data ? open.length : "…"} />
      </div>
      <div className="mb-6 grid gap-4 xl:grid-cols-2">
        <Card title="Action queue">
          {open.length === 0 ? <Empty>Nothing needs you right now.</Empty> : (
            <ul className="divide-y divide-border">
              {open.slice(0, 10).map((a) => (
                <li key={a.id} className="flex flex-wrap items-start gap-2 py-2.5">
                  <Pill v={a.severity} />
                  <div className="min-w-0 flex-1"><p className="text-sm">{a.title}</p><p className="text-xs text-muted-foreground">{ago(a.first_seen)} · owner {a.owner ?? "—"} · {a.next_action ?? ""}</p></div>
                  <Link to="/admin/alerts" className="text-xs text-primary">Open</Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Operations timeline">
          {!log.data?.length ? <Empty>No events recorded yet.</Empty> : (
            <ul className="max-h-96 space-y-2 overflow-y-auto">
              {log.data.map((e) => <li key={e.id} className="flex gap-3 text-sm"><span className="w-20 shrink-0 text-xs text-muted-foreground">{ago(e.at)}</span><span className="min-w-0"><b className="font-medium">{e.action}</b> <span className="text-muted-foreground">by {e.actor_id ?? e.actor_type} · {e.resource_type}</span></span></li>)}
            </ul>
          )}
        </Card>
      </div>
      <div className="mb-3 flex items-center gap-2">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">Range</span>
        {[7, 14, 30].map((n) => <Button key={n} size="sm" variant={range === n ? "default" : "outline"} onClick={() => setRange(n)}>{n}d</Button>)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {([
          ["Sales by day (Shopify)", ["sales"], "line"], ["Orders by day (Shopify)", ["orders"], "bar"],
          ["Products added by source (Shopify tags)", ["restock", "picks"], "bar"], ["Listing success vs failure (dashboard jobs)", ["ok", "failed"], "bar"],
        ] as const).map(([t, keys, kind]) => (
          <Card key={t} title={t}>
            {sh.isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : empty([...keys]) ? <Empty>No data in this range.</Empty> : (
              <div className="h-56"><ResponsiveContainer>
                {kind === "line" ? (
                  <LineChart data={chart}><CartesianGrid stroke="hsl(var(--border))" /><XAxis dataKey="day" {...axis} /><YAxis {...axis} /><Tooltip {...tip} /><Line dataKey="sales" stroke="hsl(var(--primary))" dot={false} /></LineChart>
                ) : (
                  <BarChart data={chart}><CartesianGrid stroke="hsl(var(--border))" /><XAxis dataKey="day" {...axis} /><YAxis {...axis} allowDecimals={false} /><Tooltip {...tip} />
                    {keys.map((k, i) => <Bar key={k} dataKey={k} stackId="a" fill={i ? "hsl(var(--destructive))" : "hsl(var(--primary))"} />)}</BarChart>
                )}
              </ResponsiveContainer></div>
            )}
          </Card>
        ))}
        <Card title="Low-stock trend">
          <p className="text-sm text-muted-foreground">History builds from daily snapshots; current: {val("stock", (s) => `${s.low} low, ${s.out} out`)} ({when(d?.fetched_at)}).</p>
        </Card>
      </div>
    </>
  );
};
export default Overview;

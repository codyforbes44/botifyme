import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Bell, Menu, Search, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ago, useOpsTable } from "@/lib/ops";
import { cn } from "@/lib/utils";

export const ADMIN_NAV = [
  ["", "Overview"], ["picks", "Picks inbox"], ["catalog", "Catalog"], ["runs", "Restock runs"], ["suppliers", "Suppliers"],
  ["agents", "Agents & Slack"], ["alerts", "Alerts"], ["activity", "Activity log"], ["policies", "Automation & policies"], ["settings", "Settings"],
] as const;

const Rail = ({ onPick, openAlerts }: { onPick?: () => void; openAlerts: number }) => (
  <nav className="flex flex-col gap-0.5 p-3" aria-label="Admin">
    {ADMIN_NAV.map(([p, l]) => (
      <NavLink key={p} to={`/admin/${p}`} end={p === ""} onClick={onPick}
        className={({ isActive }) => cn("flex items-center justify-between px-3 py-2.5 text-sm transition-colors", isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
        {l}
        {p === "alerts" && openAlerts > 0 && <span className="text-xs font-semibold">{openAlerts}</span>}
      </NavLink>
    ))}
    <div className="mt-4 border-t border-border pt-3 text-xs uppercase tracking-widest text-muted-foreground px-3">Tools</div>
    <Link to="/admin/listings" onClick={onPick} className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground">Draft review</Link>
    <Link to="/admin/products" onClick={onPick} className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground">Product editor</Link>
  </nav>
);

const Shell = () => {
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const alerts = useOpsTable("alerts", { select: "id,status,severity" });
  const ints = useOpsTable("integrations", { select: "provider,last_success_at" });
  const [email, setEmail] = useState("");
  useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? "")); }, []);
  const openAlerts = alerts.data?.filter((a) => a.status !== "resolved").length ?? 0;
  const lastSync = ints.data?.find((i) => i.provider === "shopify")?.last_success_at;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-3 backdrop-blur md:px-5">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></Button></SheetTrigger>
          <SheetContent side="left" className="w-72 p-0"><Rail onPick={() => setOpen(false)} openAlerts={openAlerts} /></SheetContent>
        </Sheet>
        <Link to="/admin" className="shrink-0"><Logo /></Link>
        <span className="hidden border border-highlight px-2 py-0.5 text-[10px] uppercase tracking-widest text-highlight sm:inline">Production</span>
        <form className="relative ml-auto hidden max-w-sm flex-1 md:block" onSubmit={(e) => { e.preventDefault(); nav(`/admin/catalog?q=${encodeURIComponent(q)}`); }}>
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, SKU, ID…" className="h-9 pl-8" />
        </form>
        <span className="hidden text-xs text-muted-foreground xl:inline">Shopify sync {ago(lastSync)}</span>
        <Link to="/admin/alerts" className="relative ml-auto p-2 md:ml-0" aria-label={`${openAlerts} open alerts`}>
          <Bell className="h-5 w-5" />
          {openAlerts > 0 && <span className="absolute right-0 top-0 min-w-4 bg-destructive px-1 text-center text-[10px] font-bold text-destructive-foreground">{openAlerts}</span>}
        </Link>
        <span className="hidden max-w-40 truncate text-xs text-muted-foreground lg:inline">{email}</span>
        <Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => supabase.auth.signOut().then(() => nav("/auth"))}><LogOut className="h-4 w-4" /></Button>
      </header>
      <div className="flex">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-border lg:block"><Rail openAlerts={openAlerts} /></aside>
        <main className="min-w-0 flex-1 p-4 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
};

const AdminLayout = () => {
  const nav = useNavigate();
  const [state, setState] = useState<"loading" | "ok" | "denied">("loading");
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return nav("/auth");
      const { data: ok } = await supabase.rpc("has_role", { _user_id: data.session.user.id, _role: "admin" });
      setState(ok ? "ok" : "denied");
    });
  }, [nav]);
  if (state === "loading") return <div className="grid min-h-screen place-items-center text-muted-foreground">Checking access…</div>;
  if (state === "denied") return <div className="grid min-h-screen place-items-center p-6 text-center"><div><h1 className="font-display text-3xl">Admins only</h1><p className="mt-2 text-muted-foreground">This account doesn't have admin access.</p><Button className="mt-4" onClick={() => supabase.auth.signOut().then(() => nav("/auth"))}>Sign out</Button></div></div>;
  return <Shell />;
};

export default AdminLayout;

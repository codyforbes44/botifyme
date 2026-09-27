// Shared ops helpers: service-role client, audit log, alerts, quality gates.
import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2";

export const svc = (): SupabaseClient =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

export interface Audit {
  actor_type: string; actor_id?: string | null; action: string; resource_type?: string; resource_id?: string | null;
  request_id?: string | null; before?: unknown; after?: unknown; source?: string; result?: "ok" | "error" | "rejected";
  error_code?: string | null; error_message?: string | null;
}
export async function audit(db: SupabaseClient, a: Audit) {
  const { error } = await db.from("activity_log").insert({ result: "ok", ...a });
  if (error) console.error("audit insert failed", error);
}

export async function raiseAlert(db: SupabaseClient, a: {
  severity: "critical" | "high" | "medium" | "low"; kind: string; title: string; source?: string;
  related_type?: string; related_id?: string | null; owner?: string; next_action?: string; dedupe_key?: string;
}) {
  if (a.dedupe_key) {
    const { data } = await db.from("alerts").select("id,status").eq("dedupe_key", a.dedupe_key).maybeSingle();
    if (data) {
      await db.from("alerts").update({ last_seen: new Date().toISOString(), status: data.status === "resolved" ? "open" : data.status, title: a.title }).eq("id", data.id);
      return;
    }
  }
  await db.from("alerts").insert(a);
}

// Words that force rejection (branded/licensed/adult/unsafe). Conservative, explicit list.
const BLOCKED = [
  "nike", "adidas", "disney", "marvel", "pokemon", "gucci", "louis vuitton", "chanel", "apple", "airpods", "nfl", "nba",
  "star wars", "hello kitty", "barbie", "supreme", "rolex", "replica", "counterfeit", "dupe",
  "sex toy", "vibrator", "nsfw", "explicit", "taser", "stun gun", "knife", "vape", "nicotine", "cbd", "weapon",
];
export function qualityScan(text: string) {
  const t = text.toLowerCase();
  return BLOCKED.filter((w) => new RegExp(`\\b${w}\\b`).test(t));
}

export async function hmacHex(secret: string, body: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

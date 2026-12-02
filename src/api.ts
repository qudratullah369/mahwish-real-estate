/**
 * Tiny record store. Tries the hosting platform's `actions` endpoint first;
 * if it isn't there (local dev, static hosting) it transparently falls back
 * to localStorage so enquiries, shortlist and meetings still work.
 */
type Rec = { id: string; value: any; createdAt: number };
const LS = "mq-records-v1";
let remoteOk: boolean | null = null;

function readAll(): Record<string, Rec[]> { try { return JSON.parse(localStorage.getItem(LS) || "{}"); } catch { return {}; } }
function writeAll(d: Record<string, Rec[]>) { try { localStorage.setItem(LS, JSON.stringify(d)); } catch { throw new Error("Browser storage is unavailable."); } }

async function remote(action: string, args: any) {
  const res = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, args }) });
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("json")) throw new Error("no-remote");
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || `Request failed (${res.status})`);
  return json.data;
}

function local(action: string, args: any) {
  const db = readAll(); const col: Rec[] = db[args.collection] || [];
  if (action === "records.list") return { records: [...col].sort((a, b) => b.createdAt - a.createdAt) };
  if (action === "records.create") {
    if (args.idempotency_key && col.some((r: any) => r.key === args.idempotency_key)) return { ok: true };
    const rec: any = { id: args.idempotency_key || `r-${Date.now()}`, key: args.idempotency_key, value: args.value, createdAt: Date.now() };
    db[args.collection] = [rec, ...col]; writeAll(db); return rec;
  }
  if (action === "records.delete") { db[args.collection] = col.filter(r => r.id !== args.id); writeAll(db); return { ok: true }; }
  throw new Error(`Unknown action ${action}`);
}

export async function api(action: string, args: any) {
  if (remoteOk !== false) {
    try { const d = await remote(action, args); remoteOk = true; return d; }
    catch (e: any) { if (remoteOk === true) throw e; remoteOk = false; }
  }
  return local(action, args);
}
export function key() { return `mq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }

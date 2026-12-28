import "server-only";
import { dashboard, dashboardConfigured } from "./dashboard-api";
import { refundTiers } from "./cancellation";

export type { Catalog } from "./catalog-types";
import type { Catalog } from "./catalog-types";

/** Used only when the dashboard isn't connected (local demo). */
const demo: Catalog = {
  services: [],
  gst: { mode: "flat", flatPct: 5 },
  gatewayFeePct: 0,
  property: { checkIn: "2 pm", checkOut: "12 noon", registration: "", instagram: "", facebook: "", maps: "" },
  rooms: [],
  cancellation: refundTiers.map((t) => ({ daysBefore: t.minDaysBefore, refundPct: t.percent })),
};

/** Kept for a few seconds so every page doesn't wait on the dashboard; owner edits show up within CATALOG_TTL_MS (default 30 s). */
let memo: { at: number; value: Catalog } | null = null;
export async function getCatalog(): Promise<Catalog> {
  if (!dashboardConfigured()) return demo;
  const ttl = Number(process.env.CATALOG_TTL_MS ?? 30_000);
  if (memo && Date.now() - memo.at < ttl) return memo.value;
  const r = await dashboard<Catalog>("GET", "/api/public/catalog");
  if (r.ok) memo = { at: Date.now(), value: r.data };
  return r.ok ? r.data : (memo?.value ?? demo);
}

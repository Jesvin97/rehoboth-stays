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
  cancellation: refundTiers.map((t) => ({ daysBefore: t.minDaysBefore, refundPct: t.percent })),
};

export async function getCatalog(): Promise<Catalog> {
  if (!dashboardConfigured()) return demo;
  const r = await dashboard<Catalog>("GET", "/api/public/catalog");
  return r.ok ? r.data : demo;
}

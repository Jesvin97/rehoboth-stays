// Checks that the website's price calculation and the dashboard's agree, for many combinations.
//   DASHBOARD_API_URL=http://localhost:3002 DASHBOARD_API_SECRET=... npx tsx scripts/parity-check.ts
// (the dashboard must be running with its catalog loaded: npm run seed:catalog)
import crypto from "node:crypto";
import { quote } from "../src/lib/pricing";
import { rooms } from "../src/lib/rooms";
import { addDays, todayIST } from "../src/lib/dates";

const base = process.env.DASHBOARD_API_URL ?? "http://localhost:3002";
const secret = process.env.DASHBOARD_API_SECRET ?? "";
if (secret.length < 32) throw new Error("Set DASHBOARD_API_SECRET (same as the dashboard's WEBSITE_API_SECRET).");

async function dashQuote(body: unknown): Promise<{ ok: boolean; total?: number; gst?: number; discount?: number; error?: string }> {
  const raw = JSON.stringify(body);
  const path = "/api/public/quote";
  const ts = String(Math.floor(Date.now() / 1000));
  const nonce = crypto.randomBytes(18).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update([ts, nonce, "POST", path, crypto.createHash("sha256").update(raw).digest("hex")].join("\n")).digest("hex");
  const res = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", "x-timestamp": ts, "x-nonce": nonce, "x-signature": sig }, body: raw });
  const j = await res.json();
  return res.ok ? { ok: true, total: j.quote.total, gst: j.quote.gst, discount: j.quote.discount } : { ok: false, error: j.error };
}

const addOnSets: string[][] = [[], ["pickup"], ["dinner", "spa"], ["pickup", "dinner", "cooking", "spa"]];
const coupons: (string | null)[] = [null, "DIRECT10", "EARLY30", "STAY5"];
let checked = 0;
const bad: string[] = [];

for (const room of rooms) {
  for (const plan of ["bb", "meals"] as const) {
    for (const nights of [1, 2, 3, 5, 7]) {
      for (const adults of [1, room.baseOccupancy, room.baseOccupancy + 1, room.maxAdults]) {
        if (adults < 1 || adults > room.maxAdults) continue;
        for (const addOns of addOnSets) {
          for (const coupon of coupons) {
            const checkIn = addDays(todayIST(), 30);
            const checkOut = addDays(checkIn, nights);
            const web = quote({ roomSlug: room.slug, plan, checkIn, checkOut, adults, children: 0, addOns, coupon });
            if (!web.ok) continue;
            const dash = await dashQuote({ roomSlug: room.slug, plan, checkIn, checkOut, adults, children: 0, services: addOns, coupon: coupon ?? undefined });
            checked++;
            if (!dash.ok || dash.total !== web.total || dash.gst !== web.gst) {
              bad.push(`${room.slug} ${plan} ${nights}n ${adults}a [${addOns}] ${coupon ?? "-"}: website ${web.total} (GST ${web.gst}) vs dashboard ${dash.ok ? `${dash.total} (GST ${dash.gst})` : dash.error}`);
            }
          }
        }
      }
    }
  }
}

console.log(`${checked} combinations compared: ${bad.length ? bad.length + " DIFFER" : "all identical"}.`);
for (const b of bad.slice(0, 15)) console.log("  " + b);
process.exit(bad.length ? 1 : 0);

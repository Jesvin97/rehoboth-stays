import { NextResponse } from "next/server";
import { dashboard, dashboardConfigured } from "@/lib/dashboard-api";
import { PRIVACY_VERSION } from "@/lib/site";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** "Request a callback": sent to the dashboard's inbox. */
export async function POST(req: Request) {
  const limited = await rateLimit([{ name: "leads-ip", max: 5, windowSec: 3600, key: clientIp(req) }]);
  if (limited) return limited;
  const b = (await req.json().catch(() => null)) as { kind?: string; name?: string; phone?: string; note?: string; consent?: boolean } | null;
  if (!b || b.kind !== "callback") return NextResponse.json({ ok: false }, { status: 400 });

  // Personal data is only taken with the person's consent.
  if (b.consent !== true) return NextResponse.json({ ok: false }, { status: 400 });
  const name = b.name?.trim().slice(0, 100) || null;
  const phone = b.phone?.replace(/\D/g, "") || null;
  if (!name || !phone || !/^[6-9]\d{9}$/.test(phone)) return NextResponse.json({ ok: false }, { status: 400 });
  const limitedPhone = await rateLimit([{ name: "leads-phone", max: 3, windowSec: 86400, key: phone }]);
  if (limitedPhone) return limitedPhone;

  // Without the dashboard the form still works (the callback also opens WhatsApp).
  if (!dashboardConfigured()) return NextResponse.json({ ok: true, stored: false });
  const r = await dashboard("POST", "/api/public/leads", { name, phone, note: b.note?.slice(0, 300), consent: true, noticeVersion: PRIVACY_VERSION });
  return r.ok ? NextResponse.json({ ok: true, stored: true }) : NextResponse.json({ ok: false }, { status: 502 });
}

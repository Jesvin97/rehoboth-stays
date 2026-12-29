import { NextResponse } from "next/server";
import { DASHBOARD_CODE, dashboard, dashboardConfigured } from "@/lib/dashboard-api";
import { cashfreeConfigured } from "@/lib/cashfree-server";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const NOT_FOUND = { ok: false, error: "We couldn't find a booking with that ID and mobile number. Please check both and try again." };

type Lookup = {
  booking: { code: string; status: string; confirmed: boolean; roomName: string; checkIn: string; checkOut: string; total: number };
  cancel: { canCancel: boolean; daysBefore: number; percent: number; refund: number; alreadyCancelled: boolean; refundStatus: string | null };
};
type Cancelled = { refund: number; percent: number; refundStatus: "none" | "paid" | "processing" | "failed" | "awaiting_approval"; alreadyCancelled: boolean };

/**
 * Guest cancellation. The guest proves it is their booking with the booking ID AND the mobile number used.
 *   action "preview": shows what they would be refunded today (nothing changes).
 *   action "confirm": cancels the booking and sends the refund.
 * Everything is decided by the dashboard from the dates; the browser can't choose the refund.
 */
export async function POST(req: Request) {
  // Stops anyone guessing booking IDs and phone numbers: limits per address, per booking ID and per phone.
  const limitedIp = await rateLimit([{ name: "cancel-ip", max: 15, windowSec: 3600, key: clientIp(req) }]);
  if (limitedIp) return limitedIp;

  const body = (await req.json().catch(() => null)) as { ref?: string; phone?: string; action?: string; reason?: string } | null;
  const code = body?.ref?.trim().toUpperCase() ?? "";
  const phone = body?.phone?.replace(/\D/g, "") ?? "";
  const limitedTarget = await rateLimit([
    { name: "cancel-ref", max: 6, windowSec: 3600, key: code },
    { name: "cancel-phone", max: 10, windowSec: 3600, key: phone },
  ]);
  if (limitedTarget) return limitedTarget;
  if (!body || (body.action !== "preview" && body.action !== "confirm")) return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  if (!cashfreeConfigured() || !dashboardConfigured()) {
    return NextResponse.json({ ok: false, error: "Online cancellation is not available right now. Please call us." }, { status: 503 });
  }
  if (!DASHBOARD_CODE.test(code) || !/^[6-9]\d{9}$/.test(phone)) return NextResponse.json(NOT_FOUND, { status: 404 });

  if (body.action === "preview") {
    const r = await dashboard<Lookup>("POST", "/api/public/cancel/lookup", { code, phone });
    if (!r.ok) return r.status === 404 ? NextResponse.json(NOT_FOUND, { status: 404 }) : NextResponse.json({ ok: false, error: "Something went wrong. Please try again, or call us." }, { status: 502 });
    const { booking: b, cancel: c } = r.data;
    return NextResponse.json({
      ok: true, ref: b.code, roomName: b.roomName, checkIn: b.checkIn, checkOut: b.checkOut, total: b.total,
      status: b.status === "cancelled" ? "cancelled" : b.confirmed ? "paid" : "other",
      daysBefore: c.daysBefore, canCancel: c.canCancel, percent: c.percent, refund: c.refund, refundStatus: c.refundStatus,
    });
  }

  const r = await dashboard<Cancelled>("POST", "/api/public/cancel", { code, phone, reason: String(body.reason ?? "").slice(0, 200) });
  if (!r.ok) {
    if (r.status === 404) return NextResponse.json(NOT_FOUND, { status: 404 });
    if (r.status === 409) return NextResponse.json({ ok: false, error: r.error }, { status: 409 });
    return NextResponse.json({ ok: false, error: "Something went wrong. Please try again, or call us." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, ...r.data });
}

import { NextResponse } from "next/server";
import { REF_RE } from "@/lib/booking-schema";
import { cashfreeConfigured, mockPaymentsAllowed } from "@/lib/cashfree-server";
import { DASHBOARD_CODE } from "@/lib/dashboard-api";
import { confirmPayment } from "@/lib/payments";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Called by the browser after the Cashfree window closes. The browser's word is never trusted: the server asks Cashfree
 * whether the order is paid and the dashboard confirms the booking. The Cashfree webhook (/api/pay/webhook) does the same,
 * so a booking is saved even if the guest closes the tab.
 */
export async function POST(req: Request) {
  const limited = await rateLimit([{ name: "pay-verify-ip", max: 60, windowSec: 600, key: clientIp(req) }]);
  if (limited) return limited;
  const body = (await req.json().catch(() => null)) as { ref?: string; mockOrderId?: string } | null;
  const ref = body?.ref ?? "";

  if (!cashfreeConfigured()) {
    if (!mockPaymentsAllowed()) return NextResponse.json({ ok: false, error: "Online booking is temporarily unavailable." }, { status: 503 });
    // Demo mode (no keys): accept only the mock order created for this ref.
    const ok = REF_RE.test(ref) && body?.mockOrderId === `order_mock_${ref}`;
    return NextResponse.json({ ok, mode: "mock" }, { status: ok ? 200 : 400 });
  }
  if (!DASHBOARD_CODE.test(ref)) return NextResponse.json({ ok: false, error: "Missing payment details." }, { status: 400 });

  const result = await confirmPayment(ref).catch((err) => {
    console.error(err);
    return "failed" as const;
  });
  if (result === "paid") return NextResponse.json({ ok: true, mode: "live" });
  if (result === "pending") return NextResponse.json({ ok: false, pending: true, error: "Payment is not confirmed yet." }, { status: 202 });
  if (result === "refunded") return NextResponse.json({ ok: false, refunded: true, error: "Sorry, these dates were taken by another guest while you were paying. Your payment is being refunded in full (5 to 7 working days)." }, { status: 409 });
  if (result === "needs_review") return NextResponse.json({ ok: false, error: "Payment received but the booking needs a quick check. We will contact you." }, { status: 409 });
  return NextResponse.json({ ok: false, error: "Payment could not be verified." }, { status: 400 });
}

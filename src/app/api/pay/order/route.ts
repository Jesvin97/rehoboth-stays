import { NextResponse } from "next/server";
import { quote } from "@/lib/pricing";
import { getRoom } from "@/lib/rooms";
import { todayIST } from "@/lib/dates";
import { bookingRef, isCheckoutRequest } from "@/lib/booking-schema";
import { cashfreeConfigured, cashfreeEnv, createOrder, mockPaymentsAllowed } from "@/lib/cashfree-server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { dashboard, dashboardConfigured } from "@/lib/dashboard-api";
import { PRIVACY_VERSION, site } from "@/lib/site";
import { otpEnabled, tokenValid } from "@/lib/otp";

/**
 * Starts a payment. The dashboard works out the price and holds the dates in one step (the amount shown in the browser is
 * never trusted), then a Cashfree order is created for the FULL amount, using the booking code as the order id.
 */
export async function POST(req: Request) {
  // Each attempt can hold dates for 25 minutes, so limit how fast one person can start them.
  const ip = clientIp(req);
  const limitedIp = await rateLimit([{ name: "order-ip", max: 8, windowSec: 600, key: ip }]);
  if (limitedIp) return limitedIp;

  const body = await req.json().catch(() => null);
  if (!isCheckoutRequest(body)) {
    return NextResponse.json({ error: "Please check your details and try again." }, { status: 400 });
  }
  const limitedPhone = await rateLimit([{ name: "order-phone", max: 4, windowSec: 600, key: body.guest.phone }]);
  if (limitedPhone) return limitedPhone;
  if (otpEnabled() && !tokenValid(body.guest.email.trim().toLowerCase(), body.otpToken)) {
    return NextResponse.json({ error: "Please verify your email first." }, { status: 403 });
  }
  if (body.checkIn < todayIST()) {
    return NextResponse.json({ error: "Check-in can't be in the past." }, { status: 400 });
  }

  const q = quote({
    roomSlug: body.room, also: body.also, checkIn: body.checkIn, checkOut: body.checkOut,
    adults: body.adults, children: body.children, addOns: body.addOns, coupon: body.coupon,
  });
  if (!q.ok) return NextResponse.json({ error: q.error }, { status: 400 });
  const room = getRoom(body.room)!;

  // Demo mode (no Cashfree keys): nothing is saved and no money moves. Refused on the live site.
  if (!cashfreeConfigured()) {
    if (!mockPaymentsAllowed()) {
      console.error("Cashfree keys are missing on the live site; refusing to run demo payments.");
      return NextResponse.json({ error: "Online booking is temporarily unavailable. Please call us to book." }, { status: 503 });
    }
    const ref = bookingRef();
    return NextResponse.json({ mode: "mock", ref, orderId: `order_mock_${ref}`, amount: q.total });
  }
  if (!dashboardConfigured()) {
    console.error("Cashfree is live but the dashboard connection is not configured.");
    return NextResponse.json({ error: "Online booking is temporarily unavailable. Please call us to book." }, { status: 503 });
  }

  // 1. Dashboard: price + hold the dates (409 if someone else has them).
  const g = body.guest;
  const hold = await dashboard<{ code: string; total: number }>("POST", "/api/public/holds", {
    roomSlug: body.room, extraRoomSlug: body.also, checkIn: body.checkIn, checkOut: body.checkOut, adults: body.adults, children: body.children,
    services: body.addOns, coupon: body.coupon ?? undefined, consent: body.consent === true, noticeVersion: PRIVACY_VERSION,
    guest: { name: g.name, phone: g.phone, email: g.email, bookingFor: g.bookingFor, otherName: g.otherName, otherPhone: g.otherPhone, gstin: g.gstin, company: g.company, requests: g.requests, message: g.message },
  });
  if (!hold.ok) {
    if (hold.status === 409) return NextResponse.json({ error: "Sorry, those dates were just taken. Please choose different dates." }, { status: 409 });
    if (hold.status >= 400 && hold.status < 500) return NextResponse.json({ error: hold.error }, { status: 400 });
    return NextResponse.json({ error: "We couldn't reserve your dates. Please try again in a moment." }, { status: 502 });
  }
  const { code, total } = hold.data;
  if (total !== q.total) console.error(`Price differs for ${code}: dashboard ${total}, website ${q.total}. The dashboard's price is charged.`);

  // 2. Cashfree order for the dashboard's total; 3. tell the dashboard which order belongs to the hold.
  const release = () => dashboard("POST", `/api/public/holds/${code}/release`, {});
  try {
    const email = g.email?.trim();
    const order = await createOrder({
      orderId: code,
      amountRupees: total,
      customer: {
        id: `guest_${code.replace(/[^A-Za-z0-9]/g, "")}`,
        phone: g.phone,
        name: g.name.trim().slice(0, 100),
        email: email && /^\S+@\S+\.\S+$/.test(email) ? email : undefined,
      },
      // Cashfree needs an https return address; the modal flow works without one (local testing).
      returnUrl: site.url.startsWith("https://") ? `${site.url}/book/return?ref=${code}` : undefined,
      expiresInMinutes: 16, // shorter than the dashboard's 25-minute hold, so no payment can land after the hold ends
      note: `${body.also ? "2 x " : ""}${room.name.replace(/[[\]]/g, "")}, ${body.checkIn} to ${body.checkOut}`,
    });
    if (!order.payment_session_id) throw new Error("Cashfree returned no payment session");
    const attached = await dashboard("POST", `/api/public/holds/${code}/order`, { orderId: String(order.cf_order_id) });
    if (!attached.ok) throw new Error("could not attach the order: " + attached.error);
    return NextResponse.json({ mode: "live", ref: code, paymentSessionId: order.payment_session_id, env: cashfreeEnv(), amount: total });
  } catch (err) {
    console.error(err);
    await release();
    return NextResponse.json({ error: "We couldn't start the payment. Please try again in a moment." }, { status: 502 });
  }
}

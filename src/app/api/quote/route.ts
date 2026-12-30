import { NextResponse } from "next/server";
import { dashboard, dashboardConfigured } from "@/lib/dashboard-api";
import { fromDashboard, quote, type DashboardQuote } from "@/lib/pricing";
import { getCatalog } from "@/lib/catalog";

/** Live price for the booking screens. With the dashboard connected the price is the dashboard's, never a number held here. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b.room !== "string" || typeof b.checkIn !== "string" || typeof b.checkOut !== "string" || typeof b.adults !== "number" || typeof b.children !== "number") {
    return NextResponse.json({ ok: false, error: "Please check the details." }, { status: 400 });
  }
  const picked = (Array.isArray(b.addOns) ? b.addOns : []).filter((x: unknown): x is string => typeof x === "string" && /^[a-z0-9-]{1,40}$/.test(x)).slice(0, 20);
  const coupon = typeof b.coupon === "string" ? b.coupon.slice(0, 40) : null;
  const also = typeof b.also === "string" ? b.also.slice(0, 40) : undefined;
  const input = { roomSlug: b.room, also, checkIn: b.checkIn, checkOut: b.checkOut, adults: b.adults, children: b.children, addOns: picked, coupon };

  if (!dashboardConfigured()) { // local demo: placeholder rates from rooms.ts
    const q = quote(input);
    return NextResponse.json(q, { status: q.ok ? 200 : 400 });
  }
  const r = await dashboard<{ quote: DashboardQuote }>("POST", "/api/public/quote", {
    roomSlug: input.roomSlug, extraRoomSlug: also, checkIn: input.checkIn, checkOut: input.checkOut, adults: input.adults, children: input.children, services: picked, coupon: coupon ?? undefined,
  });
  if (!r.ok) return NextResponse.json({ ok: false, error: r.status >= 400 && r.status < 500 ? r.error : "We couldn't get the price. Please try again." }, { status: r.status >= 400 && r.status < 500 ? 400 : 502 });
  const { services } = await getCatalog();
  return NextResponse.json(fromDashboard(r.data.quote, services, picked), { headers: { "Cache-Control": "no-store" } });
}

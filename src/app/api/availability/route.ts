import { NextResponse } from "next/server";
import { dashboard, dashboardConfigured } from "@/lib/dashboard-api";
import { addDays, nightsBetween, parseISO, todayIST } from "@/lib/dates";
import { getRoom } from "@/lib/rooms";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Public availability, with no guest details, read live from the dashboard (the single source of truth).
 *   /api/availability?in=YYYY-MM-DD&out=YYYY-MM-DD  -> rooms that are NOT free for those dates
 *   /api/availability?room=slug                     -> date ranges already booked for that room
 * A cancellation in the dashboard shows up for the next visitor straight away.
 */
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export async function GET(req: Request) {
  const limited = await rateLimit([{ name: "availability-ip", max: 120, windowSec: 60, key: clientIp(req), memoryOnly: true }]);
  if (limited) return limited;
  const url = new URL(req.url);
  // Without the dashboard (demo mode) everything shows as free.
  if (!dashboardConfigured()) return NextResponse.json({ unavailable: [], booked: [] }, { headers: NO_STORE });
  // If we can't tell, never block a guest: the dates are checked again, atomically, when they start to pay.
  const unknown = () => NextResponse.json({ unavailable: [], booked: [], unknown: true }, { headers: NO_STORE });

  const room = url.searchParams.get("room");
  if (room) {
    if (!getRoom(room)) return NextResponse.json({ error: "Unknown room." }, { status: 400, headers: NO_STORE });
    const r = await dashboard<{ booked: { from: string; to: string }[] }>("GET", `/api/public/booked?room=${encodeURIComponent(room)}`);
    return r.ok ? NextResponse.json({ booked: r.data.booked }, { headers: NO_STORE }) : unknown();
  }

  // With no dates this still answers with today's rates (for "from" prices); `unavailable` is only meaningful when dates are given.
  const given = url.searchParams.has("in");
  const checkIn = url.searchParams.get("in") ?? todayIST();
  const checkOut = url.searchParams.get("out") ?? addDays(checkIn, 1);
  if (!parseISO(checkIn) || !parseISO(checkOut) || nightsBetween(checkIn, checkOut) < 1 || nightsBetween(checkIn, checkOut) > 30 || checkOut <= todayIST()) {
    return NextResponse.json({ error: "Invalid dates." }, { status: 400, headers: NO_STORE });
  }
  const q = new URLSearchParams({ checkIn, checkOut, adults: "1", children: "0", });
  const r = await dashboard<{ rooms: { slug: string; available: boolean; reason?: string; quote: { nights: number; roomAmount: number } | null }[] }>("GET", `/api/public/availability?${q.toString()}`);
  if (!r.ok) return unknown();
  const rates = Object.fromEntries(r.data.rooms.filter((x) => x.quote?.nights).map((x) => [x.slug, Math.round(x.quote!.roomAmount / x.quote!.nights)]));
  const unavailable = given ? r.data.rooms.filter((x) => !x.available && x.reason === "booked").map((x) => x.slug) : [];
  return NextResponse.json({ unavailable, rates }, { headers: NO_STORE });
}

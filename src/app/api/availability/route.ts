import { NextResponse } from "next/server";
import { dashboard, dashboardConfigured } from "@/lib/dashboard-api";
import { nightsBetween, parseISO, todayIST } from "@/lib/dates";
import { getRoom } from "@/lib/rooms";

/**
 * Public availability, with no guest details, read live from the dashboard (the single source of truth).
 *   /api/availability?in=YYYY-MM-DD&out=YYYY-MM-DD  -> rooms that are NOT free for those dates
 *   /api/availability?room=slug                     -> date ranges already booked for that room
 * A cancellation in the dashboard shows up for the next visitor straight away.
 */
export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export async function GET(req: Request) {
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

  const checkIn = url.searchParams.get("in") ?? "";
  const checkOut = url.searchParams.get("out") ?? "";
  if (!parseISO(checkIn) || !parseISO(checkOut) || nightsBetween(checkIn, checkOut) < 1 || nightsBetween(checkIn, checkOut) > 30 || checkOut <= todayIST()) {
    return NextResponse.json({ error: "Invalid dates." }, { status: 400, headers: NO_STORE });
  }
  const q = new URLSearchParams({ checkIn, checkOut, adults: "1", children: "0", plan: "bb" });
  const r = await dashboard<{ rooms: { slug: string; available: boolean; reason?: string }[] }>("GET", `/api/public/availability?${q.toString()}`);
  if (!r.ok) return unknown();
  return NextResponse.json({ unavailable: r.data.rooms.filter((x) => !x.available && x.reason === "booked").map((x) => x.slug) }, { headers: NO_STORE });
}

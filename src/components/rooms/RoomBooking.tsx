"use client";

import Link from "next/link";
import { useState } from "react";
import type { Room } from "@/lib/rooms";
import { inr } from "@/lib/pricing";
import { useQuote } from "@/lib/use-quote";
import { addDays, formatShort, nightsBetween, todayIST } from "@/lib/dates";
import { selectionQuery, type BookingSelection } from "@/lib/booking-params";
import { describeTiers, refundLabel, refundPercent, tiersFrom } from "@/lib/cancellation";
import { useCatalog } from "@/lib/use-catalog";
import { Stepper } from "../ui/Stepper";
import { useBookedRanges, useUnavailableRooms } from "@/lib/use-availability";

/**
 * Left column: add-ons. Right column: live price card.
 * Both share one selection, so this component renders the two-column body.
 */
export function RoomBooking({ room, initial, children }: { room: Room; initial: BookingSelection; children: React.ReactNode }) {
  const [sel, setSel] = useState<BookingSelection>({
    ...initial,
    adults: Math.min(initial.adults, room.maxAdults),
    children: Math.min(initial.children, room.maxChildren),
  });
  const set = (patch: Partial<BookingSelection>) => setSel((s) => ({ ...s, ...patch }));
  const { q, error: quoteError } = useQuote({ roomSlug: room.slug, checkIn: sel.checkIn, checkOut: sel.checkOut, adults: sel.adults, children: sel.children, addOns: sel.addOns });
  const today = todayIST();
  const catalog = useCatalog();
  const tiers = catalog ? tiersFrom(catalog.cancellation) : undefined;
  const services = catalog?.services ?? [];
  const { unavailable } = useUnavailableRooms(sel.checkIn, sel.checkOut);
  const isBooked = unavailable.includes(room.slug);
  const bookedRanges = useBookedRanges(room.slug);

  return (
    <div className="flex flex-wrap items-start gap-12">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-10">
        {children}

        <p className="text-sm text-muted">
          Paid in full when you book. {describeTiers(tiers, catalog?.gatewayFeePct)}.{" "}
          <Link href="/terms#cancellation">Full policy</Link>
        </p>

        {services.length ? (
        <section className="flex flex-col gap-4 border-t border-line-soft pt-8" aria-labelledby="addons-h">
          <h2 id="addons-h" className="font-display text-[26px] font-medium">Add to your stay</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {services.map((a) => {
              const on = sel.addOns.includes(a.code);
              return (
                <button
                  key={a.code}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set({ addOns: on ? sel.addOns.filter((x) => x !== a.code) : [...sel.addOns, a.code] })}
                  className={`lift flex flex-col gap-1.5 rounded-[3px] border-2 p-4 text-left ${on ? "border-accent bg-accent-wash" : "border-line bg-white"}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <strong>{a.name}</strong>
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 text-sm text-white ${on ? "border-accent bg-accent" : "border-line-strong bg-white"}`}>{on ? "✓" : ""}</span>
                  </span>
                  <span className="text-sm text-muted">+ {inr(a.price)}, {a.unit}</span>
                </button>
              );
            })}
          </div>
        </section>
        ) : null}
      </div>

      <aside aria-label="Book this room" className="sticky top-24 flex w-full max-w-[420px] flex-[1_1_340px] flex-col gap-4 rounded-[3px] border border-line bg-white p-6 shadow-soft">
        <div>
          <strong className="font-display text-[28px]">{q ? inr(q.nightlyRate) : "…"}</strong>
          <span className="text-muted"> / night</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5">
          <label className="field-label">
            Check-in
            <input
              className="field"
              type="date"
              min={today}
              value={sel.checkIn}
              onChange={(e) => {
                const v = e.target.value;
                set({ checkIn: v, checkOut: nightsBetween(v, sel.checkOut) < 1 ? addDays(v, 1) : sel.checkOut });
              }}
            />
          </label>
          <label className="field-label">
            Check-out
            <input className="field" type="date" min={addDays(sel.checkIn, 1)} value={sel.checkOut} onChange={(e) => set({ checkOut: e.target.value })} />
          </label>
        </div>
        <div className="flex flex-col gap-3 rounded-xl border border-line px-3.5 py-3">
          <Stepper label="Adults" hint={`Up to ${room.maxAdults}`} value={sel.adults} min={1} max={room.maxAdults} onChange={(v) => set({ adults: v })} />
          <Stepper label="Children" hint="11 or under" value={sel.children} min={0} max={room.maxChildren} onChange={(v) => set({ children: v })} />
        </div>

        {q ? (
          <div className="flex flex-col gap-2 border-t border-line-soft pt-3.5 text-[15px] text-ink-soft">
            <div className="flex justify-between"><span>{inr(q.nightlyRate)} × {q.nights} {q.nights === 1 ? "night" : "nights"}</span><span>{inr(q.roomTotal)}</span></div>
            {q.extraAdultTotal ? <div className="flex justify-between"><span>Extra adult × {q.nights}</span><span>{inr(q.extraAdultTotal)}</span></div> : null}
            {q.addOnTotal ? <div className="flex justify-between"><span>Add-ons ({q.addOnLines.length})</span><span>{inr(q.addOnTotal)}</span></div> : null}
            <div className="flex justify-between"><span>GST</span><span>{inr(q.gst)}</span></div>
            <div className="flex justify-between pt-1.5 text-lg font-bold text-ink"><span>Total</span><span>{inr(q.total)}</span></div>
            <p className="text-[13px] text-muted">Have a coupon? Apply it at checkout.</p>
          </div>
        ) : (
          quoteError ? <p role="alert" className="rounded-[3px] bg-error-bg px-3 py-2.5 text-sm text-error-ink">{quoteError}</p> : null
        )}

        {isBooked ? (
          <p role="alert" className="rounded-[3px] bg-error-bg px-3 py-2.5 text-sm text-error-ink">
            Sorry, {room.name} is booked for these dates. Please try other dates, or look at our other rooms.
          </p>
        ) : null}

        {q && !isBooked ? (
          <Link href={`/book?${selectionQuery(sel)}`} className="btn-primary min-h-[52px] rounded-xl no-underline">
            Reserve now
          </Link>
        ) : (
          <button type="button" disabled className="btn-primary min-h-[52px] rounded-xl">Reserve now</button>
        )}
        {bookedRanges.length ? (
          <p className="text-[13px] text-muted">
            Already booked: {bookedRanges.slice(0, 6).map((r) => `${formatShort(r.from)} to ${formatShort(r.to)}`).join(", ")}
            {bookedRanges.length > 6 ? " and more" : ""}.
          </p>
        ) : null}
        <p className="text-center text-[13px] text-muted">
          Full payment at booking, secured by Cashfree
          <br />
          If you cancel today: {refundLabel(refundPercent(sel.checkIn, today, tiers))}. The earlier you cancel, the more you get back.
        </p>
      </aside>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { rooms } from "@/lib/rooms";
import { mergeRoom } from "@/lib/catalog-merge";
import { useCatalog } from "@/lib/use-catalog";
import { useUnavailableRooms } from "@/lib/use-availability";
import { amenities } from "@/lib/content";
import { inr } from "@/lib/pricing";
import { whatsappLink } from "@/lib/site";
import { Photo } from "../ui/Photo";

/** One "Rooms" offer: the rooms are identical, so guests pick how many, not which. */
export function RoomsSection({ query = "", checkIn = "", checkOut = "" }: { query?: string; checkIn?: string; checkOut?: string }) {
  const { unavailable, rates, loaded } = useUnavailableRooms(checkIn, checkOut);
  const catalog = useCatalog();
  const all = rooms.map((r) => mergeRoom(r, catalog));
  const single = all.filter((r) => r.slug !== "whole-home");
  const free = single.filter((r) => !unavailable.includes(r.slug));
  const [wanted, setWanted] = useState(1);
  const count = Math.min(wanted, free.length || 1);
  // Rates only come back when the dashboard answers, so never claim a room count without them.
  const live = Boolean(checkIn) && Object.keys(rates).length > 0;
  const rate = loaded ? (rates["room-1"] ?? single[0].demoRate) : undefined;
  // shortcut: the dashboard books one room or the whole home; two rooms needs a multi-room booking there.
  const slug = count === 3 ? "whole-home" : free[0]?.slug;
  const photos = [single[0].photos[0], single[2].photos[0], single[1].photos[1]].filter(Boolean);

  return (
    <article className="grid grid-cols-1 bg-white shadow-soft lg:grid-cols-[1.3fr_1fr]">
      <div className="grid grid-cols-2 gap-1">
        {photos.map((p, i) => (
          <Photo key={p.src} label={p.label} src={p.src} tone={p.tone} className={i === 0 ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]"} />
        ))}
      </div>
      <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
        <p className="text-ink-soft">{single[0].description}</p>
        <p className="text-[13px] text-muted">Images are for representation only. The actual room may differ.</p>
        <p className="text-[13px] text-muted">Images are for representation only. The actual room may differ in colour or layout.in colour or layout.</p>
        <ul aria-label="Amenities" className="flex flex-wrap gap-2 text-sm text-ink-soft">
          {amenities.map((x) => <li key={x} className="rounded-full border border-line px-3 py-1.5">{x}</li>)}
        </ul>
        <p>
          <strong className="font-display text-[32px] font-semibold">{rate ? inr(rate) : "…"}</strong>
          <span className="text-muted"> / room / night</span>
        </p>
        <p className="font-medium" role="status">
          {live ? (free.length ? `${free.length} of ${single.length} rooms free for your dates` : "All rooms are booked for your dates") : "Choose your dates to check availability"}
        </p>
        <label className="field-label">
          Number of rooms
          <select className="field" value={count} onChange={(e) => setWanted(Number(e.target.value))}>
            {single.slice(0, Math.max(free.length, 1)).map((r, i) => (
              <option key={r.slug} value={i + 1}>{i + 1}</option>
            ))}
          </select>
        </label>
        {!slug ? (
          <Link href="/#faq" className="btn-outline">Try other dates</Link>
        ) : count === 2 ? (
          <a href={whatsappLink(`Hello, I would like 2 rooms from ${checkIn || "(date)"} to ${checkOut || "(date)"}.`)} className="btn-primary">Book 2 rooms on WhatsApp</a>
        ) : (
          <Link href={`/rooms/${slug}${query ? `?${query}` : ""}`} className="btn-primary">{count === 3 ? "Book all 3 rooms" : "Book a room"}</Link>
        )}
      </div>
    </article>
  );
}

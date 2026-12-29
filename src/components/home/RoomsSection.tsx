"use client";

import Link from "next/link";
import { useRef, useState } from "react";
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
  const strip = useRef<HTMLUListElement>(null);
  const count = Math.min(wanted, free.length || 1);
  // Rates only come back when the dashboard answers, so never claim a room count without them.
  const live = Boolean(checkIn) && Object.keys(rates).length > 0;
  const rate = loaded ? (rates["room-1"] ?? single[0].demoRate) : undefined;
  // shortcut: the dashboard books one room or the whole home; two rooms needs a multi-room booking there.
  const slug = count === 3 ? "whole-home" : free[0]?.slug;
  const photos = [...new Map(single.flatMap((r) => r.photos).map((p) => [p.src, p])).values()].filter((p) => p.src);

  return (
    <article className="flex flex-col gap-6">
      <div className="relative">
        <ul ref={strip} tabIndex={0} aria-label="Room photos" className="flex snap-x snap-mandatory gap-5 overflow-x-auto [scrollbar-width:none]">
          {photos.map((p) => (
            <li key={p.src} className="w-[86%] shrink-0 snap-center lg:w-[46%]">
              <Photo label={p.label} src={p.src} tone={p.tone} className="aspect-[4/3]" sizes="(min-width: 1024px) 46vw, 86vw" />
            </li>
          ))}
        </ul>
        {([[-1, "Previous photo", "‹", "left-2"], [1, "Next photo", "›", "right-2"]] as const).map(([dir, label, sign, side]) => (
          <button key={label} type="button" aria-label={label} onClick={() => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.5, behavior: "smooth" })} className={`absolute top-1/2 ${side} flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl shadow-float`}>
            {sign}
          </button>
        ))}
      </div>
      <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-4 text-center">
        <p className="text-ink-soft">{single[0].description}</p>
        <p className="text-[13px] text-muted">Images are for representation only. The actual room may differ in colour or layout.</p>
        <ul aria-label="Amenities" className="flex flex-wrap justify-center gap-2 text-sm text-ink-soft">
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

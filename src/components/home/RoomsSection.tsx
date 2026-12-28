"use client";

import { useEffect, useState } from "react";
import { rooms } from "@/lib/rooms";
import { mergeRoom } from "@/lib/catalog-merge";
import { useCatalog } from "@/lib/use-catalog";
import { RoomCard } from "../rooms/RoomCard";
import { useUnavailableRooms } from "@/lib/use-availability";

const SAVED_KEY = "rehoboth:saved-rooms";

export function useSavedRooms() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) setSaved(JSON.parse(raw));
    } catch {
      /* storage unavailable */
    }
  }, []);
  const toggle = (slug: string) =>
    setSaved((s) => {
      const next = s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  return { saved, toggle };
}

export function RoomsSection({ query = "", centered = false, checkIn = "", checkOut = "" }: { query?: string; centered?: boolean; checkIn?: string; checkOut?: string }) {
  const { saved, toggle } = useSavedRooms();
  const { unavailable, rates, loaded } = useUnavailableRooms(checkIn, checkOut);
  const catalog = useCatalog();
  const list = rooms.map((r) => mergeRoom(r, catalog));

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
        {list.map((r) => (
          <RoomCard key={r.slug} room={r} query={query} booked={unavailable.includes(r.slug)} rate={loaded ? (rates[r.slug] ?? r.demoRate) : undefined} saved={saved.includes(r.slug)} onToggleSave={() => toggle(r.slug)} />
        ))}
      </div>
      <p className={`text-sm text-muted ${centered ? "text-center" : ""}`} aria-live="polite">
        {saved.length ? `♥ ${saved.length} ${saved.length === 1 ? "room" : "rooms"} saved for later` : "Tap the heart to save a room for later."}
      </p>
    </div>
  );
}

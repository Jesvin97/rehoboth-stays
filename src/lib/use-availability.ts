"use client";

import { useEffect, useState } from "react";

/**
 * Which rooms are booked for the chosen dates. Refreshes every minute and whenever the tab is
 * opened again, so dates freed by a cancellation show up without the visitor reloading.
 */
export function useUnavailableRooms(checkIn: string, checkOut: string): { unavailable: string[]; rates: Record<string, number>; loaded: boolean } {
  const [state, setState] = useState<{ key: string; unavailable: string[]; rates: Record<string, number> }>({ key: "", unavailable: [], rates: {} });
  const key = `${checkIn}|${checkOut}`;

  useEffect(() => {
    let stop = false;
    const load = async () => {
      const res = await fetch(checkIn && checkOut ? `/api/availability?in=${checkIn}&out=${checkOut}` : "/api/availability", { cache: "no-store" }).catch(() => null);
      const data = await res?.json().catch(() => null);
      if (!stop && res?.ok && Array.isArray(data?.unavailable)) setState({ key, unavailable: data.unavailable, rates: data.rates ?? {} });
    };
    load();
    const timer = setInterval(load, 60_000);
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stop = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [checkIn, checkOut, key]);

  const fresh = state.key === key;
  return { unavailable: fresh ? state.unavailable : [], rates: fresh ? state.rates : {}, loaded: fresh };
}

/** Date ranges already booked for one room, for showing on the room page. */
export function useBookedRanges(room: string): { from: string; to: string }[] {
  const [ranges, setRanges] = useState<{ from: string; to: string }[]>([]);
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const res = await fetch(`/api/availability?room=${encodeURIComponent(room)}`, { cache: "no-store" }).catch(() => null);
      const data = await res?.json().catch(() => null);
      if (!stop && res?.ok && Array.isArray(data?.booked)) setRanges(data.booked);
    };
    load();
    const timer = setInterval(load, 60_000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [room]);
  return ranges;
}

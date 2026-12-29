"use client";

import { useEffect, useState } from "react";
import type { Quote, QuoteInput } from "./pricing";

/** The live price from /api/quote (the dashboard's price). Keeps the last answer on screen while a new one loads. */
export function useQuote(input: QuoteInput): { q: Quote | null; error: string } {
  const [res, setRes] = useState<{ q: Quote | null; error: string }>({ q: null, error: "" });
  const body = JSON.stringify({ room: input.roomSlug, also: input.also, checkIn: input.checkIn, checkOut: input.checkOut, adults: input.adults, children: input.children, addOns: input.addOns, coupon: input.coupon ?? null });
  useEffect(() => {
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: ctl.signal });
        const j = await r.json();
        setRes(j.ok ? { q: j, error: "" } : { q: null, error: j.error ?? "We couldn't get the price." });
      } catch (e) {
        if ((e as Error).name !== "AbortError") setRes((s) => ({ ...s, error: "We couldn't get the price. Please try again." }));
      }
    }, 250);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [body]);
  return res;
}

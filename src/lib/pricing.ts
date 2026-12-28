import { getRoom } from "./rooms";
import { nightsBetween, parseISO, todayIST } from "./dates";

/**
 * Prices come from the dashboard (the owner sets them there). This file only holds the add-on/coupon labels, the
 * demo-mode fallback `quote()`, and `fromDashboard()`, which reshapes the dashboard's answer for the screens.
 */

/** GST on room tariff. 5% applies to rooms up to ₹7,500/night — confirm with the client's accountant. */
export const GST_RATE = 0.05;

export const addOns = [
  { id: "pickup", name: "Airport pickup", price: 1800, unit: "one way" },
  { id: "dinner", name: "Candlelight dinner", price: 2500, unit: "for two" },
  { id: "cooking", name: "Cooking class", price: 1200, unit: "per stay" },
  { id: "spa", name: "Ayurveda massage", price: 2200, unit: "60 min" },
] as const;
export type AddOnId = (typeof addOns)[number]["id"];

export const coupons = [
  { code: "DIRECT10", title: "10% off when you book on our website", type: "percent", value: 10, minNights: 1 },
  { code: "EARLY30", title: "₹750 off, booked 30+ days ahead", type: "flat", value: 750, minNights: 2 },
  { code: "STAY5", title: "15% off on stays of 5 nights or more", type: "percent", value: 15, minNights: 5 },
] as const;
export type CouponCode = (typeof coupons)[number]["code"];

export type QuoteInput = {
  roomSlug: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  addOns: string[];
  coupon?: string | null;
};

export type Quote = {
  ok: true;
  nights: number;
  nightlyRate: number;
  roomTotal: number;
  extraAdults: number;
  extraAdultTotal: number;
  addOnLines: { id: string; name: string; price: number }[];
  addOnTotal: number;
  coupon: { code: string; discount: number } | null;
  couponError: string | null;
  taxable: number;
  gst: number;
  total: number;
};

export type QuoteError = { ok: false; error: string };

export function findCoupon(code: string | null | undefined) {
  if (!code) return undefined;
  return coupons.find((c) => c.code === code.trim().toUpperCase());
}

export function couponDiscount(code: string, roomCost: number, nights: number): number {
  const c = findCoupon(code);
  if (!c || nights < c.minNights) return 0;
  return c.type === "percent" ? Math.round((roomCost * c.value) / 100) : Math.min(c.value, roomCost);
}

export function quote(input: QuoteInput): Quote | QuoteError {
  const room = getRoom(input.roomSlug);
  if (!room) return { ok: false, error: "Room not found." };
  if (!parseISO(input.checkIn) || !parseISO(input.checkOut)) return { ok: false, error: "Please choose valid dates." };
  // Today is allowed (same-day booking); earlier days never are. Checked here so the browser and the server agree.
  if (input.checkIn < todayIST()) return { ok: false, error: "Check-in can't be in the past." };
  const nights = nightsBetween(input.checkIn, input.checkOut);
  if (nights < 1) return { ok: false, error: "Check-out must be after check-in." };
  if (nights > 30) return { ok: false, error: "Stays longer than 30 nights, please contact us." };
  if (input.adults < 1 || input.adults > room.maxAdults) return { ok: false, error: `This room takes up to ${room.maxAdults} adults.` };
  if (input.children < 0 || input.children > room.maxChildren) return { ok: false, error: `This room takes up to ${room.maxChildren} children.` };

  // Demo-mode price only: with the dashboard connected, /api/quote answers with the dashboard's own price.
  const nightlyRate = room.demoRate;
  const roomTotal = nightlyRate * nights;
  const extraAdults = 0;
  const extraAdultTotal = 0;

  const addOnLines = addOns
    .filter((a) => input.addOns.includes(a.id))
    .map((a) => ({ id: a.id, name: a.name, price: a.price }));
  const addOnTotal = addOnLines.reduce((s, a) => s + a.price, 0);

  const roomCost = roomTotal + extraAdultTotal;
  let coupon: Quote["coupon"] = null;
  let couponError: string | null = null;
  if (input.coupon) {
    const c = findCoupon(input.coupon);
    if (!c) couponError = "That code isn't valid.";
    else if (nights < c.minNights) couponError = `${c.code} needs at least ${c.minNights} nights.`;
    else coupon = { code: c.code, discount: couponDiscount(c.code, roomCost, nights) };
  }

  const taxable = roomCost - (coupon?.discount ?? 0) + addOnTotal;
  const gst = Math.round(taxable * GST_RATE);
  const total = taxable + gst;

  return { ok: true, nights, nightlyRate, roomTotal, extraAdults, extraAdultTotal, addOnLines, addOnTotal, coupon, couponError, taxable, gst, total };
}

/** The dashboard's price answer, reshaped for the booking screens. */
export type DashboardQuote = { nights: number; roomAmount: number; servicesAmount: number; discount: number; gst: number; total: number; couponError?: string; couponCode?: string };
export function fromDashboard(d: DashboardQuote, addOnIds: string[]): Quote {
  return {
    ok: true, nights: d.nights, nightlyRate: Math.round(d.roomAmount / d.nights), roomTotal: d.roomAmount, extraAdults: 0, extraAdultTotal: 0,
    addOnLines: addOns.filter((a) => addOnIds.includes(a.id)).map((a) => ({ id: a.id, name: a.name, price: a.price })), addOnTotal: d.servicesAmount,
    coupon: d.couponCode ? { code: d.couponCode, discount: d.discount } : null, couponError: d.couponError ?? null,
    taxable: d.total - d.gst, gst: d.gst, total: d.total,
  };
}

export function inr(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

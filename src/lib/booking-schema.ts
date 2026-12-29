/** What the browser sends when it asks the server to start a payment. */
export type CheckoutRequest = {
  room: string;
  /** Second room of a two-room booking. */
  also?: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  addOns: string[];
  coupon: string | null;
  /** The guest ticked the privacy-notice consent box. */
  consent: boolean;
  /** Proof of WhatsApp verification, when the owner has switched it on. */
  otpToken?: string;
  guest: {
    name: string;
    phone: string; // 10 digits
    email: string;
    bookingFor: "self" | "other";
    otherName?: string;
    otherPhone?: string;
    gstin?: string;
    company?: string;
    requests: string[];
    message: string;
  };
};

export function isCheckoutRequest(x: unknown): x is CheckoutRequest {
  if (!x || typeof x !== "object") return false;
  const r = x as Record<string, unknown>;
  const g = r.guest as Record<string, unknown> | undefined;
  return (
    typeof r.room === "string" &&
    (r.also == null || typeof r.also === "string") &&
    typeof r.checkIn === "string" &&
    typeof r.checkOut === "string" &&
    typeof r.adults === "number" &&
    typeof r.children === "number" &&
    Array.isArray(r.addOns) &&
    r.consent === true &&
    !!g &&
    typeof g.name === "string" &&
    g.name.trim().length > 1 &&
    typeof g.phone === "string" &&
    /^[6-9]\d{9}$/.test(g.phone) &&
    (g.otherPhone == null || g.otherPhone === "" || (typeof g.otherPhone === "string" && /^[6-9]\d{9}$/.test(g.otherPhone)))
  );
}

/** Booking IDs: "RS-" + 8 characters. Older bookings have 6, so both lengths are accepted. */
export const REF_RE = /^RS-[0-9A-Z]{6,8}$/;

/** A booking ID from the platform's secure random generator (not Math.random). */
export function bookingRef() {
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let out = "";
  while (out.length < 8) {
    for (const b of globalThis.crypto.getRandomValues(new Uint8Array(16))) {
      if (b < 252 && out.length < 8) out += chars[b % 36]; // 252 = 7 x 36: no modulo bias
    }
  }
  return `RS-${out}`;
}

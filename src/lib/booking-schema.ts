/** What the browser sends when it asks the server to start a payment. */
export type CheckoutRequest = {
  room: string;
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

export function bookingRef() {
  const n = Math.floor(Math.random() * 36 ** 6).toString(36).toUpperCase().padStart(6, "0");
  return `RS-${n}`;
}

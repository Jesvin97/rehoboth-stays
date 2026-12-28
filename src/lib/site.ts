/**
 * Site-wide details. Everything in [brackets] is a placeholder to replace
 * with the client's real information.
 */
export const site = {
  name: "Ambattu Rehoboth Stays",
  initial: "R",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  region: "Munnar, Kerala",
  locationLine: "[Village], [District], Kerala, 45 min from [Nearest airport]",
  address: "Near St Michael's Syro-Malabar Church, Nullatanni, Munnar, Keralam 685612, India",
  phone: "+91 83040 85273",
  phoneHref: "tel:+918304085273",
  whatsappNumber: "918304085273", // digits only, used for wa.me links
  email: "info@ambatturehobothstays.com",
  hosts: "[Host names]",
  hostFirstName: "[Host]",
  registration: "Approved by Kerala Tourism, [Grade / Reg. no.]",
  rating: "[4.9]",
  reviewCount: "[N]",
  checkInTime: "2 pm",
  checkOutTime: "11 am",
  description:
    "A family-run homestay in Kerala. Three rooms, and hosts who show you the place the way locals live it.",
  social: {
    instagram: "#",
    facebook: "#",
    youtube: "#",
    maps: "#",
  },
} as const;

/** Bump when the privacy notice text changes; stored with each consent. */
export const PRIVACY_VERSION = "2026-11-b";

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

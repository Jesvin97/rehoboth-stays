export const site = {
  name: "Ambattu Rehoboth Stays",
  initial: "R",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  region: "Munnar, Kerala",
  locationLine: "Nullatanni, Munnar, Kerala",
  address: "Near St Michael's Syro-Malabar Church, Nullatanni, Munnar, Keralam 685612, India",
  phone: "+91 83040 85273",
  phoneHref: "tel:+918304085273",
  whatsappNumber: "918304085273", // digits only, used for wa.me links
  email: "info@ambatturehobothstays.com",
      registration: "", // the owner sets this in the dashboard (Settings)
  checkInTime: "2 pm",
  checkOutTime: "12 noon",
  description:
    "Homestay in Munnar, Kerala: three rooms or the whole home, room only. Book direct online with live prices and instant availability.",
  social: {
    instagram: "#",
    facebook: "#",
    youtube: "",
    maps: "https://www.google.com/maps/search/?api=1&query=10.0872785,77.0580267", // pin from the owner's Google Maps link (listed there as "Nirmala Homestay")
  },
} as const;

/** Bump when the privacy notice text changes; stored with each consent. */
export const PRIVACY_VERSION = "2026-11-b";

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

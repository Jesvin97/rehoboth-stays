/** What the owner sets in the dashboard and the website shows: add-ons, GST, the refund tiers and the gateway fee. */
export type Catalog = {
  services: { code: string; name: string; price: number; unit: string }[];
  gst: { mode: string; flatPct: number };
  gatewayFeePct: number;
  /** Set by the owner in the dashboard (Settings). Empty means not set. */
  property: { checkIn: string; checkOut: string; registration: string; instagram: string; facebook: string; maps: string };
  /** Room text and photos the owner set in the dashboard (Rooms). Empty means use the website's default. */
  rooms: { slug: string; description: string; photos: { url: string; caption: string }[] }[];
  /** Most days first, e.g. [{daysBefore:16, refundPct:75}, ...]. */
  cancellation: { daysBefore: number; refundPct: number }[];
};

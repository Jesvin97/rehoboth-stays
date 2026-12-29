import type { MetadataRoute } from "next";
import { rooms } from "@/lib/rooms";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/rooms", ...rooms.map((r) => `/rooms/${r.slug}`), "/terms", "/policies"].map((p) => ({ url: `${site.url}${p}` }));
}

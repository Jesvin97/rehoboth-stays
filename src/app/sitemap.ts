import type { MetadataRoute } from "next";
import { rooms } from "@/lib/rooms";
import { site } from "@/lib/site";
import { stories } from "@/lib/stories";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/rooms", ...rooms.map((r) => `/rooms/${r.slug}`), "/about", "/explore", "/stories", ...stories.map((s) => `/stories/${s.slug}`), "/terms", "/policies", "/site-map"].map((p) => ({ url: `${site.url}${p}` }));
}

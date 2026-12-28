import type { Catalog } from "./catalog-types";
import type { Room } from "./rooms";
import { site } from "./site";

/** The room with the owner's dashboard text and photos on top of the website's defaults. */
export function mergeRoom(room: Room, catalog: Catalog | null | undefined): Room {
  const c = catalog?.rooms.find((r) => r.slug === room.slug);
  if (!c) return room;
  return {
    ...room,
    description: c.description || room.description,
    photos: c.photos.length ? c.photos.map((p) => ({ label: p.caption || room.name, tone: "#c9d3ca", src: p.url })) : room.photos,
  };
}

/** Links and registration: the dashboard's value when set, otherwise the website's default (empty = don't show). */
export function siteLinks(catalog: Catalog | null | undefined) {
  const p = catalog?.property;
  const real = (u: string) => (u && u !== "#" ? u : "");
  return {
    registration: p?.registration || "",
    instagram: p?.instagram || real(site.social.instagram),
    facebook: p?.facebook || real(site.social.facebook),
    maps: p?.maps || real(site.social.maps),
  };
}

"use client";

import { siteLinks } from "@/lib/catalog-merge";
import { useCatalog } from "@/lib/use-catalog";

/** No review text is written here: guests read the real ones on Google. */
export function Reviews() {
  const maps = siteLinks(useCatalog()).maps;
  return (
    <div className="mx-auto flex max-w-[640px] flex-col items-center gap-3 text-center">
      <h2 className="h2">What guests say</h2>
      {/* shortcut: rating typed from the Google listing on 29 Dec 2026; update it here when it changes. */}
      <p className="font-display text-[28px]"><span aria-hidden="true" className="text-gold">★ </span>4.3 out of 5 on Google</p>
      {maps ? <a href={maps} className="btn-outline" target="_blank" rel="noopener noreferrer">Read the reviews</a> : null}
    </div>
  );
}

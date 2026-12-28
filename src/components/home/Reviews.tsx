"use client";

import { useCatalog } from "@/lib/use-catalog";
import { siteLinks } from "@/lib/catalog-merge";

/** No review text is written here: guests read the real ones on Google. */
export function Reviews() {
  const maps = siteLinks(useCatalog()).maps;
  return (
    <div className="mx-auto flex max-w-[640px] flex-col items-center gap-5 text-center">
      <h2 className="h2">What guests say</h2>
      <p className="text-ink-soft">Read what our guests wrote about their stay, on Google.</p>
      {maps ? <a href={maps} className="btn-outline" target="_blank" rel="noopener noreferrer">Read our Google reviews</a> : null}
    </div>
  );
}

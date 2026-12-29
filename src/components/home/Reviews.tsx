"use client";

import { siteLinks } from "@/lib/catalog-merge";
import { useCatalog } from "@/lib/use-catalog";
import { abroadReviews, reviews } from "@/lib/content";

export function Reviews() {
  const maps = siteLinks(useCatalog()).maps;
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <h2 className="h2">Guest reviews</h2>
      {/* shortcut: rating typed from the Google listing on 29 Dec 2026; update it here when it changes. */}
      <p className="font-display text-2xl"><span aria-hidden="true" className="text-gold">★ </span>4.3 out of 5 on Google</p>
      {reviews.length ? (
        <ul className="grid w-full grid-cols-1 gap-3 text-left md:grid-cols-2 lg:grid-cols-4">
          {reviews.map((r) => (
            <li key={r.name} className="flex flex-col gap-3 bg-white p-5 shadow-soft">
              <p className="text-ink-soft">{r.text}</p>
              <strong className="mt-auto">{r.name}</strong>
            </li>
          ))}
        </ul>
      ) : null}
      <h3 className="mt-2 font-display text-2xl font-medium">Travellers from abroad</h3>
      <p className="text-sm text-muted">Our short summaries of their Tripadvisor reviews, 2016 to 2017.</p>
      <ul className="flex w-full flex-wrap justify-center gap-3 text-left">
        {abroadReviews.map((r) => (
          <li key={r.name} className="flex w-full flex-col gap-3 bg-white p-5 shadow-soft sm:w-[calc(50%-6px)] lg:w-[calc(33.333%-8px)]">
            <p className="text-ink-soft">{r.text}</p>
            <span className="mt-auto"><strong>{r.name}</strong><span className="text-muted"> · {r.from}</span></span>
          </li>
        ))}
      </ul>
      {maps ? <a href={maps} className="more-link" target="_blank" rel="noopener noreferrer">All reviews on Google</a> : null}
    </div>
  );
}

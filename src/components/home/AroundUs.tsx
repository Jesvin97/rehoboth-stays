"use client";

import Link from "next/link";
import { useState } from "react";
import { placeGroups } from "@/lib/content";
import { site } from "@/lib/site";
import { siteLinks } from "@/lib/catalog-merge";
import { useCatalog } from "@/lib/use-catalog";

export function AroundUs() {
  const [active, setActive] = useState(0);
  const maps = siteLinks(useCatalog()).maps;
  const g = placeGroups[active];
  return (
    <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col gap-5">
        <h2 className="h2">A base for exploring {site.region}</h2>
        <div className="ornament justify-start before:hidden" aria-hidden="true">✦</div>
        <p className="text-ink-soft">Pick a direction to see what is on the way.</p>
        <ul className="flex flex-col border-t border-line">
          {placeGroups.map((pg, i) => (
            <li key={pg.direction} className="border-b border-line">
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`flex min-h-[60px] w-full items-center justify-between gap-3 py-4 pl-4 pr-2 text-left transition-colors ${
                  i === active ? "border-l-2 border-accent bg-white" : "border-l-2 border-transparent hover:bg-white/60"
                }`}
              >
                <span className="font-display text-[22px] font-medium">{pg.direction} direction</span>
                <span className="whitespace-nowrap text-[13px] text-muted">{pg.places.length} places</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex min-h-[480px] flex-col justify-between gap-6 bg-sage p-6">
        <span className="font-display text-xl text-ink-deep">{site.address}</span>
        <div key={active} className="animate-fade-up flex flex-col gap-3 bg-white p-6 shadow-soft">
          <strong className="font-display text-[26px] font-medium">{g.direction} direction</strong>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-ink-soft sm:grid-cols-2">
            {g.places.map((p) => (
              <li key={p.name} className="flex gap-2">
                <span aria-hidden="true" className="text-gold">✦</span>
                <span>{p.name}{p.time ? <span className="text-muted"> · {p.time}</span> : null}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/explore" className="more-link">See all places to visit</Link>
            {maps ? <a href={maps} className="more-link">Get directions</a> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

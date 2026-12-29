"use client";

import Link from "next/link";
import { nearby } from "@/lib/content";
import { site } from "@/lib/site";
import { siteLinks } from "@/lib/catalog-merge";
import { useCatalog } from "@/lib/use-catalog";

export function AroundUs() {
  const maps = siteLinks(useCatalog()).maps;
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <h2 className="h2">Why stay here</h2>
      <p className="max-w-[640px] text-ink-soft">{site.address}</p>
      <ul className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
        {nearby.map((p) => (
          <li key={p.name} className="flex flex-col gap-1 bg-white p-5 shadow-soft">
            <strong className="font-display text-[28px] font-medium">{p.km} km</strong>
            <span className="text-ink-soft">{p.name}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
        <Link href="/explore" className="more-link">All places to visit</Link>
        {maps ? <a href={maps} className="more-link">Get directions</a> : null}
      </div>
    </div>
  );
}

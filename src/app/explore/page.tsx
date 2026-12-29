import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { nearby, placeGroups } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Places to visit nearby",
  description: `Waterfalls, dams, wildlife sanctuaries, tea and spice gardens and viewpoints to visit from ${site.name}, grouped by direction.`,
};

export default function ExplorePage() {
  return (
    <SiteShell>
      <div className="container-x flex flex-col gap-14 py-16">
        <div className="flex max-w-[720px] flex-col gap-4">
          <h1 className="h2">Places to visit nearby</h1>
          <div className="ornament justify-start before:hidden" aria-hidden="true">✦</div>
          <p className="text-[17px] text-ink-soft">
            Sights around {site.region}, grouped by the direction you travel from the home. Ask your host to plan a day
            route, or to arrange a driver.
          </p>
        </div>

        <section className="flex flex-col gap-4">
          <h2 className="font-display text-[30px] font-medium">How far from the home</h2>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {nearby.map((p) => (
              <li key={p.name} className="flex flex-col gap-1 border border-line p-5">
                <strong className="font-display text-[28px] font-medium">{p.km} km</strong>
                <span className="text-ink-soft">{p.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label="Directions" className="flex flex-wrap gap-3">
          {placeGroups.map((g) => (
            <a key={g.direction} href={`#${g.direction.toLowerCase()}`} className="btn-outline">{g.direction} direction</a>
          ))}
        </nav>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          {placeGroups.map((g) => (
            <section key={g.direction} id={g.direction.toLowerCase()} className="scroll-mt-32 flex flex-col gap-4">
              <h2 className="font-display text-[30px] font-medium">{g.direction} direction</h2>
              <ul className="flex flex-col border-t border-line">
                {g.places.map((p) => (
                  <li key={p.name} className="flex items-center justify-between gap-3 border-b border-line py-3 text-ink-soft">
                    <span>{p.name}</span>
                    {p.time ? <span className="whitespace-nowrap text-[13px] text-muted">{p.time}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-6 border-t border-line pt-8">
          <Link href="/rooms" className="btn-primary">Check dates &amp; book</Link>
          <a href={site.phoneHref} className="more-link">Call {site.phone}</a>
        </div>
      </div>
    </SiteShell>
  );
}

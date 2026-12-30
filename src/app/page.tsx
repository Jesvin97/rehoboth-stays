import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { Hero } from "@/components/home/Hero";
import { SectionNav } from "@/components/home/SectionNav";
import { RoomsSection } from "@/components/home/RoomsSection";
import { Reviews } from "@/components/home/Reviews";
import { Faq } from "@/components/home/Faq";
import { Callback } from "@/components/home/Callback";
import { Photo } from "@/components/ui/Photo";
import { amenities, faqs, nearby } from "@/lib/content";
import { stories } from "@/lib/stories";
import { getCatalog } from "@/lib/catalog";
import { site } from "@/lib/site";

const highlights = [
  { title: "Flower-lined courtyard", src: "/photos/courtyard-red-path.jpg" },
  { title: "Verandah evenings", src: "/photos/verandah-lanterns.jpg" },
  { title: "Gardens around the home", src: "/photos/garden-salvia-uruli.jpg" },
];
const gallery = ["house-front-gate", "verandah-seating", "garden-fountain", "courtyard-path", "garden-hibiscus-bed", "homestay-front-fence"];

const facilities = [
  { title: "The home", items: amenities.filter((a) => a !== "Breakfast available") },
  { title: "Rooms", items: ["3 private rooms", "Private bathroom", "Hot water", "Warm blankets", "2 adults and 2 children per room"] },
  { title: "Food", items: ["Breakfast available", "Outside food allowed"] },
  { title: "Around", items: ["Tea museum visits", "Jeep safaris", "Nature trails", "We speak English, Hindi and Tamil"] },
];

const getThere = [
  { title: "Getting here", text: `${site.address}. Munnar bus stand is about 2 km away.` },
  { title: "Airport and railway", text: "Kochi airport is about 106 km and Aluva railway station about 109 km by hill road. Allow at least 3 hours." },
  { title: "Places nearby", text: nearby.filter((n) => n.km < 50).map((n) => `${n.name} ${n.km} km`).join(" · ") },
];

function Title({ children, intro }: { children: string; intro?: string }) {
  return (
    <div className="section-title">
      <h2 className="h2 ornament">{children}</h2>
      {intro ? <p className="text-ink-soft">{intro}</p> : null}
    </div>
  );
}

export default async function HomePage() {
  const { property } = await getCatalog();
  const facts = [
    { label: "Check in and check out", lines: [`Check-in from ${property.checkIn}`, `Check-out by ${property.checkOut}`] },
    { label: "Rooms", lines: ["3 private rooms", "Or the whole home"] },
    { label: "Contact", lines: [site.address, site.phone, site.email] },
  ];
  return (
    <SiteShell>
      <Hero />
      <SectionNav />

      <section id="overview" className="container-x grid items-center gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-4">
          <h2 className="h2 dash">A family homestay in Munnar</h2>
          <p className="text-ink-soft">
            A warm local family hosts you in Nullatanni, minutes from Munnar town, among tea hills and flower gardens.
            Flowers line the courtyard path and lanterns light the verandah, with shops and sights a short ride away.
          </p>
          <Link href="/about" className="more-link self-start">About us</Link>
        </div>
        <Photo label="The house" src="/photos/house-front.jpg" className="aspect-[16/10]" sizes="(min-width: 1024px) 58vw, 100vw" />
      </section>

      <section id="rooms">
        <div className="container-x flex flex-col gap-8 py-14">
          <Title>Rooms</Title>
          <RoomsSection />
        </div>
      </section>

      <section id="reviews" aria-label="Testimonials">
        <div className="container-x py-14">
          <Reviews />
        </div>
      </section>

      <section id="highlights" className="bg-paper">
        <div className="container-x flex flex-col gap-8 py-14">
          <div className="grid items-end gap-4 lg:grid-cols-[1fr_1fr]">
            <h2 className="h2 dash">Highlights</h2>
            <p className="text-ink-soft">A quiet home with flowers at the door, a verandah for the evenings and gardens all around, close to Munnar town.</p>
          </div>
          <ul className="grid gap-6 md:grid-cols-3">
            {highlights.map((h) => (
              <li key={h.title} className="flex flex-col gap-3">
                <Photo label={h.title} src={h.src} className="aspect-square" sizes="(min-width: 768px) 33vw, 100vw" />
                <h3 className="font-display text-xl uppercase">{h.title}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="gallery" className="container-x flex flex-col gap-8 py-14">
        <Title intro="The house, the courtyard and the gardens, as they are.">Gallery</Title>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {gallery.map((name) => <Photo key={name} src={`/photos/${name}.jpg`} className="aspect-[4/3]" sizes="(min-width: 1024px) 33vw, 50vw" />)}
        </div>
      </section>

      <section id="information" className="bg-paper">
        <div className="container-x flex flex-col gap-10 py-14">
          <h2 className="h2 dash">Information</h2>
          <dl className="grid gap-8 md:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col gap-2 border-b border-line pb-5">
                <dt className="text-[11px] uppercase tracking-wider text-muted">{f.label}</dt>
                {f.lines.map((l) => <dd key={l} className="font-medium break-words">{l}</dd>)}
              </div>
            ))}
          </dl>
          <h2 className="h2 dash">Facilities</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {facilities.map((f) => (
              <div key={f.title} className="flex flex-col gap-2 border-t border-line pt-4">
                <h3 className="font-display text-lg uppercase">{f.title}</h3>
                <ul className="pl-4 text-ink-soft [&>li]:list-disc [&>li]:marker:text-accent">
                  {f.items.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="location" className="container-x grid gap-10 py-14 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <h2 className="h2 dash">Location &amp; directions</h2>
          <div>
            {getThere.map((g, i) => (
              <details key={g.title} open={i === 0} className="border-b border-line py-4">
                <summary className="cursor-pointer font-display text-lg uppercase">{g.title}</summary>
                <p className="mt-3 text-ink-soft">{g.text}</p>
              </details>
            ))}
          </div>
          <a href={site.social.maps} className="more-link self-start" target="_blank" rel="noopener noreferrer">Open Google Maps</a>
        </div>
        <iframe title="Map showing the homestay" src="https://www.google.com/maps?q=10.0872785,77.0580267&z=15&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full min-h-[360px] w-full border-0" />
      </section>

      <section id="faq" className="container-x flex flex-col gap-8 py-14">
        <Title>Frequently asked questions</Title>
        <Faq items={faqs} />
      </section>

      <section id="stories" className="container-x flex flex-col gap-8 pb-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="h2 dash">Travel Stories</h2>
          <Link href="/stories" className="more-link">All stories</Link>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stories.slice(0, 4).map((s) => (
            <li key={s.slug} className="flex flex-col items-start gap-4">
              {s.image ? <Photo label={s.title} src={s.image} className="aspect-[4/3] w-full" /> : null}
              <h3 className="dash-sm font-display text-xl uppercase">{s.title}</h3>
              <p className="text-ink-soft">{s.summary}</p>
              <Link href={`/stories/${s.slug}`} className="btn-primary mt-auto" aria-label={`Read ${s.title}`}>Read now</Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="callback" className="bg-accent text-white">
        <div className="container-x flex flex-col items-center gap-6 py-10 text-center">
          <div className="flex max-w-[640px] flex-col items-center gap-3">
            <h2 className="h2 text-white">Only a few rooms. Talk to your host.</h2>
            <p className="text-white/85">Leave your number and we&apos;ll call you back, or <Link href="/rooms" className="text-white underline hover:text-gold-light">book online</Link> now.</p>
          </div>
          <Callback />
        </div>
      </section>
    </SiteShell>
  );
}

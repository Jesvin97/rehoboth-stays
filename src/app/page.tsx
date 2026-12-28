import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { Hero } from "@/components/home/Hero";
import { TrustStrip } from "@/components/home/TrustStrip";
import { RoomsSection } from "@/components/home/RoomsSection";
import { AroundUs } from "@/components/home/AroundUs";
import { Reviews } from "@/components/home/Reviews";
import { Faq } from "@/components/home/Faq";
import { Callback } from "@/components/home/Callback";
import { Photo } from "@/components/ui/Photo";
import { faqs } from "@/lib/content";

function SectionTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="section-title">
      <h2 className="h2">{title}</h2>
      <div className="ornament" aria-hidden="true">✦</div>
      {children ? <p className="text-[17px] text-ink-soft">{children}</p> : null}
    </div>
  );
}

export default function HomePage() {
  return (
    <SiteShell overlayHeader>
      <Hero />

      {/* Welcome */}
      <section id="story" className="pt-28">
        <div className="container-x flex flex-col gap-16 pb-24">
          <SectionTitle title="A quiet stay in Munnar">
            Three rooms, a garden and a verandah, near St Michael&apos;s Syro-Malabar Church, Nullatanni. Book one room, or the whole home.
          </SectionTitle>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            <div className="group row-span-2 overflow-hidden"><Photo label="The house" src="/photos/house-front.jpg" className="h-full min-h-[420px]" zoom /></div>
            <div className="group overflow-hidden"><Photo label="Verandah" src="/photos/verandah-seating.jpg" className="h-[202px]" zoom /></div>
            <div className="group overflow-hidden"><Photo label="Garden" src="/photos/garden-fountain.jpg" className="h-[202px]" zoom /></div>
            <div className="group overflow-hidden"><Photo label="Courtyard" src="/photos/courtyard-path.jpg" className="h-[202px]" zoom /></div>
            <div className="group overflow-hidden"><Photo label="Entrance" src="/photos/house-front-gate.jpg" className="h-[202px]" zoom /></div>
          </div>
          <div className="flex justify-center"><Link href="/rooms" className="more-link">Explore the rooms</Link></div>
        </div>
      </section>

      {/* Trust strip */}
      <section aria-label="At a glance" className="border-y border-line bg-paper">
        <div className="container-x py-14">
          <TrustStrip />
        </div>
      </section>

      {/* Rooms */}
      <section id="rooms">
        <div className="container-x flex flex-col gap-14 py-28">
          <SectionTitle title="Rooms">
            Three identical rooms, or take the whole home. Room only.
          </SectionTitle>
          <RoomsSection centered />
          <div className="flex justify-center">
            <Link href="/rooms" className="btn-outline">Check dates &amp; compare</Link>
          </div>
        </div>
      </section>


      {/* Around us */}
      <section id="around" className="bg-paper">
        <div className="container-x py-28">
          <AroundUs />
        </div>
      </section>

      {/* Reviews */}
      <section aria-label="Guest reviews">
        <div className="container-x py-28">
          <Reviews />
        </div>
      </section>

      {/* Gallery */}
      <section aria-label="Gallery" className="grid grid-cols-2 gap-1 lg:grid-cols-3">
        {[
          { src: "/photos/homestay-front-carport.jpg", label: "Front of the homestay with the carport and red-tiled path" },
          { src: "/photos/garden-salvia-uruli.jpg", label: "Red salvia flower bed beside a brass uruli" },
          { src: "/photos/homestay-through-garden.jpg", label: "The red-roofed homestay seen through the garden" },
          { src: "/photos/garden-hibiscus-bed.jpg", label: "Hibiscus and impatiens in the garden bed" },
          { src: "/photos/homestay-front-fence.jpg", label: "The homestay entrance, decorated with hanging flower baskets" },
          { src: "/photos/courtyard-red-path.jpg", label: "Red courtyard path and round garden table" },
        ].map((g) => (
          <div key={g.src} className="group overflow-hidden">
            <Photo label={g.label} src={g.src} className="aspect-[4/3]" sizes="(max-width: 1024px) 50vw, 33vw" zoom />
          </div>
        ))}
      </section>

      {/* FAQ */}
      <section id="faq">
        <div className="mx-auto flex max-w-[880px] flex-col gap-12 px-4 py-28 sm:px-8">
          <SectionTitle title="Questions guests ask" />
          <Faq items={faqs} />
        </div>
      </section>

      {/* Callback */}
      <section id="callback" className="bg-accent text-white">
        <div className="container-x flex flex-col items-center gap-8 py-20 text-center">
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

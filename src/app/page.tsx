import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { Hero } from "@/components/home/Hero";
import { RoomsSection } from "@/components/home/RoomsSection";
import { Reviews } from "@/components/home/Reviews";
import { AroundUs } from "@/components/home/AroundUs";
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

      {/* Rooms */}
      <section id="rooms">
        <div className="container-x flex flex-col gap-6 py-10">
          <SectionTitle title="Rooms" />
          <RoomsSection />
        </div>
      </section>


      {/* Welcome */}
      <section id="story" className="">
        <div className="container-x flex flex-col gap-6 pb-10">
          <SectionTitle title="Our story">
            A warm local family hosts you in Nullatanni, minutes from Munnar town, among tea hills and flower gardens.
            Rooms have a private bathroom, hot water round the clock, warm blankets and free Wi-Fi, with parking on site.
            Ask us about tea museum visits, jeep safaris and nature trails. We speak English, Hindi and Tamil.
          </SectionTitle>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            <div className="group row-span-2 overflow-hidden"><Photo label="The house" src="/photos/house-front.jpg" className="h-full min-h-[420px]" zoom /></div>
            <div className="group overflow-hidden"><Photo label="Verandah" src="/photos/verandah-seating.jpg" className="h-[202px]" zoom /></div>
            <div className="group overflow-hidden"><Photo label="Garden" src="/photos/garden-fountain.jpg" className="h-[202px]" zoom /></div>
            <div className="group overflow-hidden"><Photo label="Courtyard" src="/photos/courtyard-path.jpg" className="h-[202px]" zoom /></div>
            <div className="group overflow-hidden"><Photo label="Entrance" src="/photos/house-front-gate.jpg" className="h-[202px]" zoom /></div>
          </div>
        </div>
      </section>

      {/* Around us */}
      <section id="around" className="bg-paper">
        <div className="container-x py-10">
          <AroundUs />
        </div>
      </section>

      <section id="reviews" aria-label="Guest reviews">
        <div className="container-x py-10">
          <Reviews />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq">
        <div className="mx-auto flex max-w-[880px] flex-col gap-8 px-4 py-10 sm:px-8">
          <SectionTitle title="Questions guests ask" />
          <Faq items={faqs} />
        </div>
      </section>

      {/* Callback */}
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

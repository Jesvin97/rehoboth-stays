import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { RoomGallery } from "@/components/rooms/RoomGallery";
import { RoomBooking } from "@/components/rooms/RoomBooking";
import { Faq } from "@/components/home/Faq";
import { getRoom, rooms } from "@/lib/rooms";
import { getCatalog } from "@/lib/catalog";
import { mergeRoom } from "@/lib/catalog-merge";
import { parseSelection, type SearchParams } from "@/lib/booking-params";
import { faqs, houseRulesFor } from "@/lib/content";

export function generateStaticParams() {
  return rooms.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const room = getRoom((await params).slug);
  return room ? { title: room.name, description: room.tagline } : {};
}

export default async function RoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { slug } = await params;
  const base = getRoom(slug);
  if (!base) notFound();
  const catalog = await getCatalog();
  const room = mergeRoom(base, catalog);
  const sel = { ...parseSelection(await searchParams), room: room.slug };

  return (
    <SiteShell>
      <div className="container-x flex flex-col gap-4 pt-5">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/" className="text-muted">Home</Link> / <Link href="/rooms" className="text-muted">Rooms</Link> / <span className="text-ink">{room.name}</span>
        </nav>
        <RoomGallery room={room} />
      </div>

      <div className="container-x pb-24 pt-10">
        <RoomBooking room={room} initial={sel}>
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-[clamp(36px,4vw,48px)] font-medium leading-[1.05]">{room.name}</h1>
            <ul className="flex flex-wrap gap-2.5 text-[15px] text-ink-soft">
              {room.chips.map((c) => (
                <li key={c} className="rounded-full border border-line px-3 py-1.5">{c}</li>
              ))}
            </ul>
            <p className="mt-2 text-lg text-ink-soft">{room.description}</p>
          </div>

          <section className="flex flex-col gap-4 border-t border-line-soft pt-8">
            <h2 className="font-display text-[26px] font-medium">House rules</h2>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-2 pl-5 text-ink-soft sm:grid-cols-2 [&>li]:list-disc">
              {houseRulesFor(catalog.property).map((r) => <li key={r}>{r}</li>)}
            </ul>
          </section>
        </RoomBooking>

        <section className="mt-16 flex flex-col gap-4 border-t border-line-soft pt-8 lg:max-w-[760px]">
          <h2 className="font-display text-[26px] font-medium">Questions guests ask</h2>
          <Faq items={faqs.slice(0, 4)} />
        </section>

      </div>
    </SiteShell>
  );
}

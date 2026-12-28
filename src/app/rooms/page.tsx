import type { Metadata } from "next";
import { SiteShell } from "@/components/site/SiteShell";
import { RoomsSection } from "@/components/home/RoomsSection";
import { StaySearch } from "@/components/rooms/StaySearch";
import { parseStay, stayQuery, type SearchParams } from "@/lib/booking-params";

export const metadata: Metadata = {
  title: "Rooms in Munnar, book direct",
  description: "Three identical rooms, or the whole home, at Ambattu Rehoboth Stays in Munnar. Live prices, check your dates and book direct.",
};

export default async function RoomsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const stay = parseStay(await searchParams);
  return (
    <SiteShell>
      <section className="bg-mist">
        <div className="container-x flex flex-col gap-8 py-14">
          <div className="flex flex-col gap-3">
            <h1 className="h2">Rooms</h1>
          </div>
          <StaySearch initial={stay} />
          <RoomsSection query={stayQuery(stay)} checkIn={stay.checkIn} checkOut={stay.checkOut} />
        </div>
      </section>
    </SiteShell>
  );
}

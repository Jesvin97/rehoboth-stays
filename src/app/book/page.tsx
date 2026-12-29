import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutHeader } from "@/components/book/CheckoutHeader";
import { Checkout } from "@/components/book/Checkout";
import { parseSelection, type SearchParams } from "@/lib/booking-params";
import { getRoom, isSecondRoom } from "@/lib/rooms";
import { getCatalog } from "@/lib/catalog";
import { mergeRoom } from "@/lib/catalog-merge";

export const metadata: Metadata = {
  title: "Review & book",
  robots: { index: false },
};

export default async function BookPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sel = parseSelection(await searchParams);
  const base = getRoom(sel.room);
  if (!base) redirect("/rooms");
  if (sel.also && !isSecondRoom(sel.room, sel.also)) redirect("/rooms");
  const room = mergeRoom(base, await getCatalog());
  return (
    <>
      <CheckoutHeader />
      <main id="main">
        <Checkout room={room} initial={sel} />
      </main>
    </>
  );
}

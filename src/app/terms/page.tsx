import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { Toc } from "@/components/site/Toc";
import { termsFor } from "@/lib/content";
import { tiersFrom } from "@/lib/cancellation";
import { getCatalog } from "@/lib/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Cancellation and refund policy, stay policy at Ambattu Rehoboth Stays, a homestay in Munnar, Kerala.",
};

export const dynamic = "force-dynamic"; // reads the owner's refund policy from the dashboard

const SECTIONS = [
  ["general", "General terms"],
  ["service", "Right to deny service"],
  ["authority", "Age & authority to contract"],
  ["binding", "Binding nature of booking"],
  ["reservation", "Reservation policy"],
  ["cancellation", "Cancellation & refunds"],
  ["check-in", "Check-in & check-out"],
  ["rules", "Stay policy"],
  ["food", "Food & beverage policy"],
  ["pets", "Pet policy"],
  ["foreign", "Foreign guest policy"],
  ["obligations", "Guest obligations & responsibilities"],
  ["force-majeure", "Force majeure & relocation"],
  ["liability", "Limitation of liability"],
  ["disclaimer", "Disclaimer & consent"],
  ["acknowledgement", "Acknowledgement of terms"],
];

function list(id: string, items: string[], numbered = false) {
  const Tag = numbered ? "ol" : "ul";
  return (
    <section id={id} className="flex flex-col gap-4">
      <h2 className="font-display text-[28px] font-medium">{SECTIONS.find((x) => x[0] === id)![1]}</h2>
      <Tag className={`pl-5 text-ink-soft ${numbered ? "[&>li]:list-decimal" : "[&>li]:list-disc"}`}>
        {items.map((x) => <li key={x}>{x}</li>)}
      </Tag>
    </section>
  );
}

export default async function TermsPage() {
  const catalog = await getCatalog();
  const refundTiers = tiersFrom(catalog.cancellation);
  const terms = termsFor(catalog.property);
  return (
    <SiteShell>
      <div className="mx-auto flex max-w-[1100px] flex-col gap-8 px-4 py-16 sm:px-6">
        <h1 className="h2">Terms &amp; Conditions</h1>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_1fr]">
        <Toc items={SECTIONS} />
        <div className="flex min-w-0 flex-col gap-14 [&>section]:scroll-mt-32">
        {list("general", terms.general)}
        {list("service", terms.service)}
        {list("authority", terms.authority)}
        {list("binding", terms.binding)}
        {list("reservation", terms.reservation)}

        <section id="cancellation" className="flex flex-col gap-4">
          <h2 className="font-display text-[28px] font-medium">Cancellation &amp; refunds</h2>
          <h3 className="font-display text-xl font-medium">Cancellation</h3>
          <p className="text-ink-soft">
            The full amount is paid online at the time of booking through Cashfree. Nothing is due at check-in.
          </p>
          <p className="text-ink-soft">The dates you book are held for you and shown as booked to everyone else, so a cancellation costs the homestay income. The earlier you cancel, the less is kept as a cancellation charge. Percentages are of the total you paid, GST included.{catalog.gatewayFeePct > 0 ? ` The payment gateway fee (${catalog.gatewayFeePct}% of the amount you paid) is deducted from any refund.` : ""}</p>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[420px] text-left">
              <thead className="bg-mist text-sm">
                <tr><th className="p-3">If you cancel…</th><th className="p-3">Refund</th><th className="p-3">Kept as cancellation charge</th></tr>
              </thead>
              <tbody className="text-ink-soft">
                {refundTiers.map((t, i) => {
                  const prev = i > 0 ? refundTiers[i - 1].minDaysBefore : null;
                  const label = prev === null ? `${t.minDaysBefore} or more days before check-in` : t.minDaysBefore === 0 ? `Up to ${prev - 1} days before check-in, including the check-in day` : `${t.minDaysBefore} to ${prev - 1} days before check-in`;
                  return (
                    <tr key={t.minDaysBefore} className="border-t border-line"><td className="p-3">{label}</td><td className="p-3 font-semibold text-ink">{t.percent > 0 ? `${t.percent}%` : "No refund"}</td><td className="p-3">{100 - t.percent}%</td></tr>
                  );
                })}
                <tr className="border-t border-line"><td className="p-3">After your stay has started</td><td className="p-3 font-semibold text-ink">Please call us</td><td className="p-3">-</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-ink-soft">
            Cancel online any time before check-in at <Link href="/book/cancel">Cancel a booking</Link> with your booking ID and mobile number. You will see your exact refund before you confirm. If you book dates that someone else booked while you were paying, you are refunded in full automatically.
          </p>
          <p className="text-ink-soft">The homestay may cancel a stay if these policies are not followed, or if the owner has a concern. Guests who cheat, disturb the peace or cause trouble to the owners or others are responsible for the consequences and may be asked to leave.</p>
          <h3 className="font-display text-xl font-medium">No-show</h3>
          <p className="text-ink-soft">If you do not arrive and have not cancelled, no refund is given.</p>
          <h3 className="font-display text-xl font-medium">Refunds</h3>
          <p className="text-ink-soft">
            Each refund is approved by the homestay, then goes back to the original payment method through Cashfree within 10 days. Questions? Call {site.phone} with your booking ID. Times are in IST.
          </p>
          <h3 className="font-display text-xl font-medium">Changing a booking</h3>
          <p className="text-ink-soft">
            To change your dates or booking, email <a href={`mailto:${site.email}`}>{site.email}</a> with your booking ID. Changes depend on availability.
          </p>
        </section>

        {list("check-in", terms.checkIn)}
        {list("rules", terms.stay)}
        {list("food", terms.food)}
        {list("pets", terms.pets, true)}
        {list("foreign", terms.foreign, true)}
        {list("obligations", terms.obligations)}
        {list("force-majeure", terms.forceMajeure)}
        {list("liability", terms.liability)}
        {list("disclaimer", terms.disclaimer)}
        {list("acknowledgement", terms.acknowledgement)}
        </div>
        </div>
      </div>
    </SiteShell>
  );
}

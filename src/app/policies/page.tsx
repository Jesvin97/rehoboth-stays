import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { Toc } from "@/components/site/Toc";
import { termsFor } from "@/lib/content";
import { tiersFrom } from "@/lib/cancellation";
import { getCatalog } from "@/lib/catalog";
import { site, PRIVACY_VERSION } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Cancellation and refund policy, house rules and privacy at Ambattu Rehoboth Stays, a homestay in Munnar, Kerala.",
};

export const dynamic = "force-dynamic"; // reads the owner's refund policy from the dashboard

const SECTIONS = [
  ["reservation", "Reservation policy"],
  ["cancellation", "Cancellation & changes"],
  ["check-in", "Check-in & check-out"],
  ["rules", "Stay policy"],
  ["food", "Food & beverage policy"],
  ["pets", "Pet policy"],
  ["foreign", "Foreign guest policy"],
  ["privacy", "Privacy notice"],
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

export default async function PoliciesPage() {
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
        {list("reservation", terms.reservation)}

        <section id="cancellation" className="flex flex-col gap-4">
          <h2 className="font-display text-[28px] font-medium">Cancellation &amp; changes</h2>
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

        <section id="privacy" className="flex flex-col gap-4">
          <h2 className="font-display text-[28px] font-medium">Privacy notice</h2>
          <p className="text-ink-soft">
            {site.name} collects and uses your personal data only as described here, under India&apos;s Digital Personal Data Protection Act, 2023. Version {PRIVACY_VERSION}.
          </p>
          <h3 className="font-display text-xl font-medium">What we collect and why</h3>
          <ul className="flex flex-col gap-2 pl-5 text-ink-soft [&>li]:list-disc">
            <li><strong>Booking:</strong> your name, mobile number, email, dates and requests, plus a GST number and company name if you give them. We use these to confirm and manage your stay, contact you about it, and issue invoices.</li>
            <li><strong>Callback request:</strong> your name and mobile number, to call you back about a stay.</li>
            <li><strong>At check-in:</strong> a government ID, as the law requires of guest accommodation. It is recorded only to meet that requirement and is not used for anything else.</li>
          </ul>
          <h3 className="font-display text-xl font-medium">Who we share it with</h3>
          <p className="text-ink-soft">
            Cashfree processes your payment; card and UPI details go to Cashfree and are never stored by us. Your booking details are kept in our booking system, run for us by our hosting providers (Cloudflare and Vercel), who handle them only on our behalf. We do not sell your data.
          </p>
          <h3 className="font-display text-xl font-medium">How long we keep it</h3>
          <p className="text-ink-soft">
            We keep booking records for as long as the law requires for accounts and tax, and callback requests for 90 days. After that we delete the data.
          </p>
          <h3 className="font-display text-xl font-medium">Your rights</h3>
          <p className="text-ink-soft">
            You can ask to see the data we hold about you, correct it, have it deleted, or withdraw your consent at any time. Withdrawing consent does not affect what we did before. Write to <a href={`mailto:${site.email}`}>{site.email}</a> or call {site.phone}; we aim to reply within 7 days.
          </p>
          <h3 className="font-display text-xl font-medium">Complaints</h3>
          <p className="text-ink-soft">
            Write to us with any privacy complaint at <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </section>
        </div>
        </div>
      </div>
    </SiteShell>
  );
}

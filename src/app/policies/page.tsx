import type { Metadata } from "next";
import { SiteShell } from "@/components/site/SiteShell";
import { site, PRIVACY_VERSION } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "How Ambattu Rehoboth Stays, a homestay in Munnar, Kerala, uses your personal data.",
};

export default function PrivacyPage() {
  return (
    <SiteShell>
      <div className="mx-auto flex max-w-[820px] flex-col px-4 py-16 sm:px-6">
        <section id="privacy" className="flex flex-col gap-4">
          <h1 className="h2">Privacy notice</h1>
          <p className="text-ink-soft">
            {site.name} collects and uses your personal data only as described here, under India&apos;s Digital Personal Data Protection Act, 2023. Version {PRIVACY_VERSION}.
          </p>
          <h3 className="font-display text-xl font-medium">What we collect and why</h3>
          <ul className="flex flex-col gap-2 pl-5 text-ink-soft [&>li]:list-disc">
            <li><strong>Booking:</strong> your name, mobile number, email, dates and requests, plus a GST number and company name if you give them. We use these to confirm and manage your stay, contact you about it, and issue invoices.</li>
            <li><strong>Callback request:</strong> your name and mobile number, to call you back about a stay.</li>
            <li><strong>At check-in:</strong> a government ID, as the law requires of guest accommodation. It is recorded only to meet that requirement and is not used for anything else.</li>
          </ul>
          <p className="text-ink-soft">
            We may also use your name, mobile number and email to send you offers and updates about the homestay. You can opt out at any time by writing to <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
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
    </SiteShell>
  );
}

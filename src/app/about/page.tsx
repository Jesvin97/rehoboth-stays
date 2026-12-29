import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { Photo } from "@/components/ui/Photo";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About us", description: `About ${site.name}, a family-run homestay in Nullatanni, Munnar.` };

export default function AboutPage() {
  return (
    <SiteShell>
      <div className="mx-auto flex max-w-[760px] flex-col gap-5 px-4 py-16 sm:px-6">
        <h1 className="h2">About {site.name}</h1>
        <Photo label="The house" src="/photos/house-front.jpg" className="aspect-[16/9]" priority />
        <p className="text-[17px] text-ink-soft">A warm local family hosts you in Nullatanni, minutes from Munnar town, among tea hills and flower gardens. We have three rooms, each with a private bathroom, hot water, warm blankets and free Wi-Fi, with parking subject to availability.</p>
        <p className="text-[17px] text-ink-soft">We are independently run, and we speak English, Hindi and Tamil. Ask us about tea museum visits, jeep safaris and nature trails.</p>
        <p className="text-ink-soft">{site.address}<br /><a href={site.phoneHref}>{site.phone}</a> · <a href={`mailto:${site.email}`}>{site.email}</a></p>
        <Link href="/rooms" className="btn-primary self-start">See rooms</Link>
      </div>
    </SiteShell>
  );
}

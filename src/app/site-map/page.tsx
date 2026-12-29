import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { stories } from "@/lib/stories";

export const metadata: Metadata = { title: "Sitemap" };

const pages = [
  ["/", "Home"], ["/about", "About us"], ["/rooms", "Rooms"], ["/rooms/whole-home", "All three rooms"], ["/explore", "Places to visit"],
  ["/stories", "Travel Stories"], ["/#faq", "FAQs"], ["/book/cancel", "Cancel a booking"], ["/terms", "Terms & Conditions"], ["/policies", "Privacy Policy"],
];

export default function SiteMapPage() {
  return (
    <SiteShell>
      <div className="mx-auto flex max-w-[760px] flex-col gap-5 px-4 py-16 sm:px-6">
        <h1 className="h2">Sitemap</h1>
        <ul className="flex flex-col gap-2 pl-5 [&_li]:list-disc">
          {pages.map(([href, label]) => (
            <li key={href}>
              <Link href={href}>{label}</Link>
              {href === "/stories" ? (
                <ul className="mt-2 flex flex-col gap-2 pl-5">
                  {stories.map((s) => <li key={s.slug}><Link href={`/stories/${s.slug}`}>{s.title}</Link></li>)}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </SiteShell>
  );
}

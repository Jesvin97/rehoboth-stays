import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { Photo } from "@/components/ui/Photo";
import { stories } from "@/lib/stories";

export const metadata: Metadata = { title: "Travel Stories from Munnar", description: "Tea hills, wildlife, viewpoints and the best time to visit Munnar." };

export default function StoriesPage() {
  return (
    <SiteShell>
      <div className="container-x flex flex-col gap-8 py-16">
        <h1 className="h2">Travel Stories</h1>
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {stories.map((s) => (
            <li key={s.slug}>
              <Link href={`/stories/${s.slug}`} className="lift flex h-full flex-col overflow-hidden rounded-[3px] border border-line bg-white text-ink no-underline">
                {s.image ? <Photo label={s.title} src={s.image} className="aspect-[4/3]" /> : null}
                <span className="flex flex-col gap-2 p-5">
                  <strong className="font-display text-2xl font-medium">{s.title}</strong>
                  <span className="text-ink-soft">{s.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SiteShell>
  );
}

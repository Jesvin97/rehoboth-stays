import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { Photo } from "@/components/ui/Photo";
import { stories } from "@/lib/stories";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return stories.find((s) => s.slug === slug);
};

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await find(params);
  return s ? { title: s.title, description: s.summary } : {};
}

export default async function StoryPage({ params }: Props) {
  const s = await find(params);
  if (!s) notFound();
  return (
    <SiteShell>
      <article className="mx-auto flex max-w-[760px] flex-col gap-5 px-4 py-16 sm:px-6">
        <Link href="/stories" className="font-semibold">All Travel Stories</Link>
        <h1 className="h2">{s.title}</h1>
        {s.image ? <Photo label={s.title} src={s.image} className="aspect-[16/9]" priority /> : null}
        {s.body.map((p) => <p key={p} className="text-[17px] text-ink-soft">{p}</p>)}
        <Link href="/rooms" className="btn-primary self-start">Check dates &amp; book</Link>
      </article>
    </SiteShell>
  );
}

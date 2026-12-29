import { nearby } from "@/lib/content";
import { Photo } from "../ui/Photo";

export function AroundUs() {
  return (
    <div className="grid grid-cols-1 overflow-hidden bg-white shadow-soft lg:grid-cols-2">
      <Photo label="The home and hills" tone="#8fa98f" src="/photos/homestay-front-fence.jpg" className="min-h-[240px]" sizes="(min-width: 1024px) 50vw, 100vw" />
      <div className="flex flex-col gap-4 p-6 sm:p-8">
        <h2 className="h2">Close to all of Munnar</h2>
        <p className="text-ink-soft">The town is a few minutes away. Tea estates, waterfalls, the dam and the national park are easy day trips.</p>
        <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
          {nearby.map((p) => (
            <li key={p.name} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5">
              <span className="text-ink-soft">{p.name}</span>
              <strong className="whitespace-nowrap font-display text-xl font-semibold">{p.km} km</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

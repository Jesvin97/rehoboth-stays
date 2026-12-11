import Link from "next/link";
import { site } from "@/lib/site";
import { LogoMark } from "./LogoMark";

/** Serif wordmark with a gold monogram. `light` for use over photos / dark bands. */
export function Logo({ light = false }: { light?: boolean }) {
  const small = `text-[9px] font-medium ${light ? "text-gold-light" : "text-accent"}`;
  return (
    <Link href="/" className={`group flex items-center gap-3 no-underline ${light ? "text-white hover:text-white" : "text-ink hover:text-ink"}`} aria-label={`${site.name} home`}>
      <LogoMark className="h-12 w-[46px] shrink-0" />
      <span className="flex flex-col leading-none" aria-hidden="true">
        <span className={small}>Ambattu</span>
        <span className="my-[3px] font-display text-[22px] font-semibold">Rehoboth</span>
        <span className={small}>Stays</span>
      </span>
    </Link>
  );
}

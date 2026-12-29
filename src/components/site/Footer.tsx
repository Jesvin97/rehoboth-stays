import Link from "next/link";
import { site } from "@/lib/site";
import { getCatalog } from "@/lib/catalog";
import { siteLinks } from "@/lib/catalog-merge";
import { Logo } from "./Logo";

const cols = [
  { title: "Stay", links: [{ href: "/rooms", label: "Rooms" }, { href: "/rooms/whole-home", label: "Book the whole home" }] },
  { title: "Discover", links: [{ href: "/about", label: "About us" }, { href: "/explore", label: "Places to visit" }, { href: "/stories", label: "Travel Stories" }, { href: "/site-map", label: "Sitemap" }] },
  { title: "Help", links: [{ href: "/#faq", label: "FAQs" }, { href: "/terms#cancellation", label: "Cancellation & refunds" }, { href: "/book/cancel", label: "Cancel a booking" }, { href: "/terms", label: "Terms & Conditions" }, { href: "/policies#privacy", label: "Privacy Policy" }] },
];

export async function Footer() {
  const links = siteLinks(await getCatalog());
  return (
    <footer className="bg-night text-[15px] text-sage">
      <div className="container-x grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <Logo light />
          <span className="mt-3">{site.address}</span>
          <a href={site.phoneHref} className="text-sage no-underline hover:text-white">Reservations: {site.phone}</a>
          <a href={`mailto:${site.email}`} className="text-sage no-underline hover:text-white">{site.email}</a>
          {links.registration ? <span className="text-sm text-sage-dim">{links.registration}</span> : null}
        </div>
        {cols.map((c) => (
          <div key={c.title} className="flex flex-col gap-2.5">
            <strong className="mb-1 text-[13px] font-medium text-gold-light">{c.title}</strong>
            {c.links.map((l) => (
              <Link key={l.href} href={l.href} className="text-sage no-underline hover:text-white">{l.label}</Link>
            ))}
          </div>
        ))}
      </div>

      <div className="container-x flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pb-10 pt-6 text-[13px] text-sage-dim">
        <span>© {new Date().getFullYear()} {site.name}. All rights reserved. Payments secured by Cashfree.</span>
        <span className="flex flex-wrap gap-5">
          {links.instagram ? <a href={links.instagram} className="text-sage-dim no-underline hover:text-white">Instagram</a> : null}
          {links.facebook ? <a href={links.facebook} className="text-sage-dim no-underline hover:text-white">Facebook</a> : null}
          {links.maps ? <a href={links.maps} className="text-sage-dim no-underline hover:text-white">Google Maps</a> : null}
        </span>
      </div>
    </footer>
  );
}

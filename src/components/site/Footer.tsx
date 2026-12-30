import Link from "next/link";
import { site } from "@/lib/site";
import { getCatalog } from "@/lib/catalog";
import { siteLinks } from "@/lib/catalog-merge";
import { Logo } from "./Logo";

const quick = [
  [["/rooms", "Rooms"], ["/rooms/whole-home", "Book the whole home"], ["/explore", "Places to visit"], ["/stories", "Travel Stories"], ["/#faq", "FAQs"]],
  [["/about", "About us"], ["/book/cancel", "Cancel a booking"], ["/terms#cancellation", "Cancellation & refunds"], ["/site-map", "Sitemap"]],
];
const legal = [["/terms", "Terms & Conditions"], ["/policies#privacy", "Privacy Policy"]];

export async function Footer() {
  const links = siteLinks(await getCatalog());
  return (
    <footer className="bg-night text-[15px] text-sage">
      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col items-start gap-2">
          <Logo light />
          <strong className="mt-5 text-[11px] uppercase tracking-wider text-sage-dim">For bookings contact</strong>
          <a href={site.phoneHref} className="text-sage no-underline hover:text-white">{site.phone}</a>
          <a href={`mailto:${site.email}`} className="text-sage no-underline hover:text-white">{site.email}</a>
          <span className="mt-3 max-w-[420px]">{site.address}</span>
          {links.registration ? <span className="text-sm text-sage-dim">{links.registration}</span> : null}
        </div>
        <nav aria-label="Quick links">
          <strong className="text-[11px] uppercase tracking-wider text-sage-dim">Quick links</strong>
          <div className="mt-4 grid grid-cols-2 gap-6">
            {quick.map((col) => (
              <ul key={col[0][0]} className="flex flex-col gap-2.5">
                {col.map(([href, label]) => <li key={href}><Link href={href} className="text-sage no-underline hover:text-white">{label}</Link></li>)}
              </ul>
            ))}
          </div>
        </nav>
      </div>

      <div className="container-x flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pb-10 pt-6 text-[13px] text-sage-dim">
        <span>© {new Date().getFullYear()} {site.name}. All Rights Reserved. Payments secured by Cashfree.</span>
        <span className="flex flex-wrap gap-5">
          {legal.map(([href, label]) => <Link key={href} href={href} className="text-sage-dim no-underline hover:text-white">{label}</Link>)}
          {links.instagram ? <a href={links.instagram} className="text-sage-dim no-underline hover:text-white">Instagram</a> : null}
          {links.facebook ? <a href={links.facebook} className="text-sage-dim no-underline hover:text-white">Facebook</a> : null}
          {links.maps ? <a href={links.maps} className="text-sage-dim no-underline hover:text-white">Google Maps</a> : null}
        </span>
      </div>
    </footer>
  );
}

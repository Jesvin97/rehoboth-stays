"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const items = [
  ["overview", "Overview"], ["rooms", "Rooms"], ["highlights", "Highlights"], ["gallery", "Gallery"],
  ["information", "Information"], ["location", "Location"], ["faq", "FAQs"], ["stories", "Travel Stories"],
];

/** Sticky in-page menu that marks the section being read. */
export function SectionNav() {
  const [active, setActive] = useState("overview");
  useEffect(() => {
    const update = () => {
      const passed = items.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight / 3);
      setActive((passed[passed.length - 1] ?? items[0])[0]);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <nav aria-label="On this page" className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="container-x flex items-center justify-between gap-4">
        <ul className="flex gap-7 overflow-x-auto whitespace-nowrap">
          {items.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? "true" : undefined} className={`block border-b-2 py-5 text-[13px] uppercase tracking-wide no-underline ${active === id ? "border-accent text-accent" : "border-transparent text-ink-soft"}`}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <Link href="/rooms" className="btn-primary shrink-0 max-sm:hidden">Book a stay</Link>
      </div>
    </nav>
  );
}

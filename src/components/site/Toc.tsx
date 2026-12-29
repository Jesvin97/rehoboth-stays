"use client";

import { useEffect, useState } from "react";

/** Contents list that stays beside the page and marks the section being read. */
export function Toc({ items }: { items: string[][] }) {
  const [active, setActive] = useState(items[0][0]);
  useEffect(() => {
    // The current section is the last one whose heading has passed the top third of the screen.
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
      const passed = items.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight / 3);
      setActive((atEnd ? items[items.length - 1] : (passed[passed.length - 1] ?? items[0]))[0]);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [items]);
  return (
    <nav aria-label="Contents" className="lg:sticky lg:top-36 lg:max-h-[calc(100vh-10rem)] lg:self-start lg:overflow-y-auto">
      <ul className="flex flex-col">
        {items.map(([id, title]) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? "true" : undefined} className={`block border-l-2 py-2 pl-4 no-underline ${active === id ? "border-accent font-semibold text-accent" : "border-transparent text-ink-soft"}`}>
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

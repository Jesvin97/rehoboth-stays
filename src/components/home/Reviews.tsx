"use client";

import { useEffect, useState } from "react";
import { abroadReviews, reviews } from "@/lib/content";

const slides = [...reviews.map((r) => ({ ...r, from: "India" })), ...abroadReviews];

/** One testimonial at a time, moving on by itself; it waits while the guest hovers or is using the arrows. */
export function Reviews() {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAt((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused]);
  const go = (d: number) => setAt((i) => (i + d + slides.length) % slides.length);
  const arrow = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-white text-2xl hover:border-accent hover:text-accent";
  return (
    <div className="flex flex-col items-center gap-8 text-center" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <h2 className="h2 ornament">Testimonials</h2>
      <div className="flex w-full max-w-[880px] items-center gap-3">
        <button type="button" className={arrow} aria-label="Previous testimonial" onClick={() => go(-1)}>‹</button>
        <div className="grid flex-1">
          {slides.map((r, i) => (
            <figure key={r.name} aria-hidden={i !== at} className={`col-start-1 row-start-1 flex flex-col justify-center gap-4 px-2 transition-opacity duration-700 ${i === at ? "opacity-100" : "invisible opacity-0"}`}>
              <blockquote className="text-lg text-ink-soft">{r.text}</blockquote>
              <figcaption>
                <strong className="block font-display text-lg uppercase">{r.name}</strong>
                <span className="text-sm text-muted">{r.from}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <button type="button" className={arrow} aria-label="Next testimonial" onClick={() => go(1)}>›</button>
      </div>
    </div>
  );
}

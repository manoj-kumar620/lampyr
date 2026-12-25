"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

type Item = { name: string; text: string; product: string };

export function Testimonials({ items }: { items: Item[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false, progress: 0 });

  function measure() {
    const el = list.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft <= 1, end: el.scrollLeft >= max - 1, progress: (el.scrollLeft + el.clientWidth) / el.scrollWidth });
  }
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // One card at a time; smooth scrolling is already switched off for reduced motion in CSS.
  const move = (direction: number) => {
    const el = list.current;
    if (el) el.scrollBy({ left: direction * ((el.firstElementChild as HTMLElement).offsetWidth + 16) });
  };
  const arrow = "icon-btn !h-12 !w-12 border border-midnight/20 bg-white text-xl hover:border-violet-deep disabled:opacity-35";

  return (
    <div className="flex flex-col gap-4">
      <ul ref={list} onScroll={measure} tabIndex={0} aria-label="Sample testimonials, scroll sideways" className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto py-2 motion-safe:scroll-smooth">
        {items.map((t) => (
          <li key={t.name} className="card flex w-[85%] shrink-0 snap-start flex-col gap-4 p-7 sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]">
            <span role="img" aria-label="5 out of 5 stars, sample" className="flex text-violet">{Array.from({ length: 5 }, (_, i) => <Icon key={i} name="star" filled className="h-4 w-4" />)}</span>
            <p className="font-display text-lg text-midnight">“{t.text}”</p>
            <p className="mt-auto flex items-center gap-3 border-t border-midnight/10 pt-4 text-sm font-semibold text-midnight">
              <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-mint">{t.name.slice(-1)}</span>
              <span>{t.name}<span className="block font-normal text-stone-600">{t.product}</span></span>
            </p>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-4">
        <div aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-lavender">
          <div className="h-full rounded-full bg-violet-deep motion-safe:transition-all" style={{ width: `${edge.progress * 100}%` }} />
        </div>
        <button type="button" aria-label="Previous reviews" disabled={edge.start} onClick={() => move(-1)} className={arrow}>←</button>
        <button type="button" aria-label="Next reviews" disabled={edge.end} onClick={() => move(1)} className={arrow}>→</button>
      </div>
    </div>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ name, images }: { name: string; images: string[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
      <div className="group overflow-hidden rounded-[2rem] bg-lavender shadow-card">
        <Image key={active} src={images[active]} alt={`Illustration of the ${name} lamp, view ${active + 1}`} width={800} height={800} preload className="rise aspect-square w-full motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-110" />
      </div>
      <div className="flex gap-3">
        {images.map((src, i) => (
          <button key={src} type="button" aria-label={`Show view ${i + 1}`} aria-pressed={active === i} onClick={() => setActive(i)} className="overflow-hidden rounded-2xl border-2 border-transparent aria-pressed:border-violet-deep">
            <Image src={src} alt="" width={96} height={96} />
          </button>
        ))}
      </div>
    </div>
  );
}

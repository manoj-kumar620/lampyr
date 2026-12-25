import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { InfoPage } from "@/features/site/info-page";

export const metadata: Metadata = { title: "About us | Lampyr" };

export default function About() {
  return (
    <InfoPage eyebrow="Our story" title="Small lights, warm evenings">
      <Image src="/products/moth-table-lamp-alt.svg" alt="" width={800} height={450} className="aspect-video w-full rounded-[2rem] object-cover" />
      <p className="text-lg">Lampyr is a fictional lamp maker named after the glow-worm. The store exists to demonstrate a complete online shop, so its products, customers and reviews are made up.</p>
      <ul className="grid gap-4 sm:grid-cols-3">
        {[["Warmth first", "Light that flatters a room and the people in it."], ["Honest pricing", "Totals are shown before you pay."], ["Easy to live with", "Simple shapes that suit many homes."]].map(([title, text]) => (
          <li key={title} className="card p-5"><h2 className="font-bold text-violet-deep">{title}</h2><p className="text-sm">{text}</p></li>
        ))}
      </ul>
      <Link href="/products" className="btn self-start">See the collection</Link>
    </InfoPage>
  );
}

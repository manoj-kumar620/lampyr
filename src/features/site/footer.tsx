import Link from "next/link";
import { Logo } from "./icons";

const columns = [
  { title: "Quick links", links: [["Shop all", "/products"], ["Wishlist", "/wishlist"], ["About us", "/about"]] },
  { title: "Customer support", links: [["Contact us", "/contact"], ["FAQ", "/faq"], ["Track an order", "/track"]] },
  { title: "Policies", links: [["Shipping and returns", "/shipping"], ["Privacy policy", "/privacy"]] },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-midnight text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-sm text-white/75">Thoughtful light for slow evenings. A demonstration store for fictional lamps.</p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="mb-3 text-sm font-bold text-mint">{column.title}</h2>
            <ul className="flex flex-col gap-2 text-sm">
              {column.links.map(([text, href]) => <li key={href}><Link href={href} className="text-white/80 hover:text-white hover:underline">{text}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-4 py-5 text-xs text-white/70">
          <p>© 2026 Lampyr. Demo store: no real payments are processed. Ratings and reviews are sample content.</p>
          <p className="flex gap-2"><span className="rounded border border-white/30 px-2">Visa</span><span className="rounded border border-white/30 px-2">Mastercard</span><span>Stripe test mode</span></p>
        </div>
      </div>
    </footer>
  );
}

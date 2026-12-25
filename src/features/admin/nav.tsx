"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["Overview", "/admin"], ["Orders", "/admin/orders"], ["Products", "/admin/products"], ["View shop", "/"]];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex flex-wrap gap-1 lg:flex-col">
      {links.map(([text, href]) => {
        const active = href === "/admin" ? path === href : href !== "/" && path.startsWith(href);
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className="rounded-xl px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white aria-[current=page]:bg-violet-deep aria-[current=page]:text-white">{text}</Link>;
      })}
    </nav>
  );
}

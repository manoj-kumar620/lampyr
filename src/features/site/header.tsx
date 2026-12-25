"use client";

import Link from "next/link";
import { CartLink } from "../cart/cart-controls";
import { categories } from "../catalog/params";
import { useWishlist } from "../wishlist/store";
import { Icon, Logo } from "./icons";

const links = [
  ["Home", "/"],
  ["Shop", "/products"],
  ["New arrivals", "/products?sort=newest"],
  ["Best sellers", "/#best-sellers"],
  ["About us", "/about"],
  ["Contact", "/contact"],
];
const categoryLinks = Object.entries(categories).map(([value, label]) => [`${label} lamps`, `/products?category=${value}`]);

const closeMenu = () => document.getElementById("mobile-menu")?.hidePopover();

export function Header() {
  const wishes = useWishlist()?.length ?? 0;
  return (
    <header className="sticky top-0 z-40 border-b border-midnight/10 bg-ivory/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-3 lg:gap-6">
        <button type="button" popoverTarget="mobile-menu" aria-label="Open menu" className="icon-btn xl:hidden"><Icon name="menu" /></button>
        <Link href="/" aria-label="Lampyr home" className="mr-auto text-midnight"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium xl:flex">
          {links.slice(0, 2).map(([text, href]) => <Link key={href} href={href} className="hover:text-violet-deep">{text}</Link>)}
          <div className="group relative">
            <button type="button" aria-haspopup="true" className="py-2 hover:text-violet-deep">Categories ▾</button>
            <ul className="card invisible absolute top-full left-0 w-48 p-2 opacity-0 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 motion-safe:transition-all">
              {categoryLinks.map(([text, href]) => <li key={href}><Link href={href} className="block rounded-xl px-3 py-2 hover:bg-lavender">{text}</Link></li>)}
            </ul>
          </div>
          {links.slice(2).map(([text, href]) => <Link key={href} href={href} className="hover:text-violet-deep">{text}</Link>)}
        </nav>
        <div className="flex items-center">
          <Link href="/products" aria-label="Find a lamp" className="icon-btn"><Icon name="search" /></Link>
          <Link href="/account" aria-label="My account" className="icon-btn max-sm:hidden"><Icon name="user" /></Link>
          <Link href="/wishlist" aria-label={`Wishlist (${wishes})`} className="icon-btn">
            <Icon name="heart" />
            {wishes > 0 && <span aria-hidden="true" className="absolute top-0 right-0 h-2.5 w-2.5 rounded-full bg-violet" />}
          </Link>
          <CartLink />
        </div>
      </div>
      <div id="mobile-menu" popover="auto" className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-ivory p-5 shadow-lift backdrop:bg-midnight/50">
        <div className="mb-6 flex items-center justify-between">
          <Logo className="text-midnight" />
          <button type="button" popoverTarget="mobile-menu" popoverTargetAction="hide" aria-label="Close menu" className="icon-btn"><Icon name="close" /></button>
        </div>
        <nav aria-label="Menu" className="flex flex-col">
          {[...links, ...categoryLinks, ["Track an order", "/track"], ["My account", "/account"], ["Owner sign in", "/login"]].map(([text, href]) => (
            <Link key={text} href={href} onClick={closeMenu} className="rounded-xl px-3 py-3 font-medium hover:bg-lavender">{text}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

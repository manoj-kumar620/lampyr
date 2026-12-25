"use client";

import { Icon } from "../site/icons";
import { toggleWish, useWishlist } from "./store";

export function WishButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const saved = useWishlist()?.includes(id) ?? false;
  return (
    <button type="button" aria-pressed={saved} aria-label={`Save ${name} to wishlist`} onClick={() => toggleWish(id)} className={`icon-btn bg-white shadow-card ${saved ? "text-violet-deep" : "text-midnight"} ${className}`}>
      <span key={String(saved)} className={saved ? "pop" : ""}><Icon name="heart" filled={saved} /></span>
    </button>
  );
}

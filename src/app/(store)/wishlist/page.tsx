"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductGrid } from "@/features/catalog/product-grid";
import { wishlistProducts } from "@/features/wishlist/actions";
import { useWishlist } from "@/features/wishlist/store";

export default function WishlistPage() {
  const ids = useWishlist();
  const [products, setProducts] = useState<Awaited<ReturnType<typeof wishlistProducts>> | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (ids) wishlistProducts(ids).then(setProducts, () => setFailed(true));
  }, [ids]);

  const shown = products?.filter((p) => ids?.includes(p.id));
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-4xl font-extrabold text-midnight">Your wishlist</h1>
      {failed ? <p role="alert">We could not load your wishlist. Reload to try again.</p> : !shown ? <p role="status">Loading…</p> : shown.length ? (
        <ProductGrid products={shown} />
      ) : (
        <div className="card flex flex-col items-start gap-4 p-8"><p>Nothing saved yet. Tap the heart on any lamp to keep it here.</p><Link href="/products" className="btn">Browse lamps</Link></div>
      )}
    </div>
  );
}

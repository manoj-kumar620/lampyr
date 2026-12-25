import Image from "next/image";
import Link from "next/link";
import { QuickAdd } from "../cart/cart-controls";
import { Icon } from "../site/icons";
import { WishButton } from "../wishlist/button";
import { availability, formatPrice } from "./params";
import { sampleRating } from "./samples";

export type CardProduct = { id: string; slug: string; name: string; priceCents: number; compareAtPriceCents: number | null; images: string[]; stockQuantity: number; lowStockThreshold: number };

export const altImage = (src: string) => src.replace(/\.svg$/, "-alt.svg");

export function Price({ priceCents, compareAtPriceCents }: { priceCents: number; compareAtPriceCents: number | null }) {
  const was = compareAtPriceCents && compareAtPriceCents > priceCents ? compareAtPriceCents : null;
  return (
    <span className="flex flex-wrap items-baseline gap-2">
      <span className="font-bold text-midnight">{formatPrice(priceCents)}</span>
      {was && (
        <>
          <s className="text-sm text-stone-600"><span className="sr-only">Was </span>{formatPrice(was)}</s>
          <span className="rounded-full bg-coral px-2 text-xs font-bold text-midnight">-{Math.round((1 - priceCents / was) * 100)}%</span>
        </>
      )}
    </span>
  );
}

export function Rating({ slug }: { slug: string }) {
  const rating = sampleRating(slug);
  if (!rating) return null;
  return (
    <span className="flex items-center gap-1 text-sm text-stone-600">
      <Icon name="star" filled className="h-4 w-4 text-violet" />
      {rating.stars} <span>({rating.count} sample)</span>
    </span>
  );
}

export function ProductCard({ product: p }: { product: CardProduct }) {
  return (
    <div className="group relative flex h-full flex-col">
      <Link href={`/products/${p.slug}`} className="flex flex-1 flex-col gap-1.5">
        <span className="relative mb-2 block overflow-hidden rounded-3xl bg-lavender shadow-card motion-safe:transition-all motion-safe:duration-300 motion-safe:group-hover:-translate-y-1 group-hover:shadow-lift">
          <Image src={p.images[0]} alt="" width={400} height={400} className="aspect-square w-full motion-safe:transition-all motion-safe:duration-500 motion-safe:group-hover:scale-105" />
          <Image src={altImage(p.images[0])} alt="" width={400} height={400} className="absolute inset-0 aspect-square w-full opacity-0 group-hover:opacity-100 motion-safe:transition-opacity motion-safe:duration-500" />
        </span>
        <span className="font-medium text-midnight">{p.name}</span>
        <Rating slug={p.slug} />
        <Price {...p} />
        <span className="text-sm text-stone-600">{availability(p.stockQuantity, p.lowStockThreshold)}</span>
      </Link>
      <WishButton id={p.id} name={p.name} className="absolute top-3 right-3" />
      <div className="absolute top-3 left-3"><QuickAdd id={p.id} name={p.name} stock={p.stockQuantity} /></div>
    </div>
  );
}

export function ProductGrid({ products }: { products: CardProduct[] }) {
  return (
    <ul className="stagger grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
    </ul>
  );
}

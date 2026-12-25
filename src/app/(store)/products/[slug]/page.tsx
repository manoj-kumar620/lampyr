import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/features/cart/cart-controls";
import { Gallery } from "@/features/catalog/gallery";
import { availability, categories } from "@/features/catalog/params";
import { altImage, Price, ProductGrid, Rating } from "@/features/catalog/product-grid";
import { findProduct, relatedProducts } from "@/features/catalog/queries";
import { sampleRating, testimonials } from "@/features/catalog/samples";
import { WishButton } from "@/features/wishlist/button";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await findProduct((await params).slug);
  return { title: product ? `${product.name} | Lampyr` : "Not found | Lampyr" };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = await findProduct((await params).slug);
  if (!product) notFound();
  const related = await relatedProducts(product);
  const specs = [["Category", `${categories[product.category]} lamp`], ["SKU", product.sku], ["Price currency", "USD"], ["Availability", availability(product.stockQuantity, product.lowStockThreshold)]];

  return (
    <div className="flex flex-col gap-16">
      <nav aria-label="Breadcrumb" className="text-sm text-stone-600">
        <Link href="/products" className="underline">Shop</Link> / <Link href={`/products?category=${product.category}`} className="underline">{categories[product.category]} lamps</Link>
      </nav>
      <article className="-mt-10 grid gap-10 lg:grid-cols-2">
        <Gallery name={product.name} images={[product.images[0], altImage(product.images[0])]} />
        <div className="flex flex-col items-start gap-4 lg:py-4">
          <div className="flex w-full items-start justify-between gap-4">
            <h1 className="text-4xl font-extrabold text-midnight md:text-5xl">{product.name}</h1>
            <WishButton id={product.id} name={product.name} />
          </div>
          <Rating slug={product.slug} />
          <div className="text-2xl"><Price {...product} /></div>
          <p className="rounded-full bg-mint px-4 py-1 text-sm font-semibold text-midnight">{availability(product.stockQuantity, product.lowStockThreshold)}</p>
          <p className="max-w-prose text-lg">{product.description}</p>
          <AddToCart id={product.id} stock={product.stockQuantity} />
          <div className="card w-full p-5 text-sm">
            <h2 className="mb-1 text-base font-bold">Delivery</h2>
            <p>Standard $9, free from $150. Express $24. Returns are explained on our <Link href="/shipping" className="underline">shipping page</Link>.</p>
          </div>
          <details className="card w-full p-5">
            <summary className="cursor-pointer font-display font-bold">Specifications</summary>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">{specs.map(([term, value]) => <div key={term} className="contents"><dt className="text-stone-600">{term}</dt><dd>{value}</dd></div>)}</dl>
          </details>
        </div>
      </article>
      {sampleRating(product.slug) && (
        <section aria-labelledby="reviews">
          <h2 id="reviews" className="mb-1 text-2xl font-extrabold text-midnight">Customer reviews</h2>
          <p className="mb-4 text-sm text-stone-600">Sample content to show the layout. These are not real reviews.</p>
          <ul className="grid gap-4 md:grid-cols-2">
            {testimonials.slice(0, 2).map((t) => <li key={t.name} className="card p-5"><p className="font-semibold">{t.name}</p><p>“{t.text}”</p></li>)}
          </ul>
        </section>
      )}
      {related.length > 0 && (
        <section aria-labelledby="related">
          <h2 id="related" className="mb-6 text-2xl font-extrabold text-midnight">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}

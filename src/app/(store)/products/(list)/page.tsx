import type { Metadata } from "next";
import Link from "next/link";
import { categories, parseCatalogParams, sorts } from "@/features/catalog/params";
import { ProductGrid } from "@/features/catalog/product-grid";
import { listProducts } from "@/features/catalog/queries";
import { Pagination } from "@/features/site/pagination";
import { SearchField } from "@/features/site/search-field";

export const metadata: Metadata = { title: "All lamps | Lampyr" };

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const params = parseCatalogParams(await searchParams);
  const { products, total, pages } = await listProducts(params);
  const pageHref = (page: number) => ({
    pathname: "/products",
    query: { q: params.q, sort: params.sort, ...(params.category && { category: params.category }), page },
  });

  return (
    <div className="flex flex-col gap-6">
      <header className="rounded-[2rem] bg-lavender px-6 py-10">
        <p className="eyebrow">{params.q ? "Search results" : "The collection"}</p>
        <h1 className="text-4xl font-extrabold text-midnight">{params.category ? `${categories[params.category]} lamps` : params.q ? `Results for “${params.q}”` : "All lamps"}</h1>
      </header>
      {/* A plain GET form: works without JavaScript and keeps filters in the URL. */}
      <form key={JSON.stringify(params)} action="/products" className="card flex flex-wrap items-end gap-3 p-4">
        <SearchField label="Search" placeholder="Search lamps by name or description" defaultValue={params.q} />
        <label className="flex min-w-36 flex-col gap-1 text-xs font-bold text-stone-600 uppercase">
          Category
          <select name="category" defaultValue={params.category ?? ""} className="field text-base font-medium normal-case">
            <option value="">All</option>
            {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="flex min-w-36 flex-col gap-1 text-xs font-bold text-stone-600 uppercase">
          Sort by
          <select name="sort" defaultValue={params.sort} className="field text-base font-medium normal-case">
            {Object.entries(sorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <button type="submit" className="btn">Apply</button>
      </form>
      <p role="status">{total} {total === 1 ? "lamp" : "lamps"}</p>
      {products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <p>No lamps match. <Link href="/products" className="underline">Clear filters</Link></p>
      )}
      <Pagination page={params.page} pages={pages} href={pageHref} />
    </div>
  );
}

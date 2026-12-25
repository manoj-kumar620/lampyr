import { categories, formatPrice } from "../catalog/params";
import { images } from "./rules";

export const input = "field";

type Product = { name: string; slug: string; sku: string; category: string; priceCents: number; description: string; images: string[]; lowStockThreshold: number; published: boolean };

export function ProductFields({ product }: { product?: Product }) {
  const label = "flex w-full max-w-md flex-col gap-1";
  return (
    <>
      <label className={label}>Name<input name="name" required defaultValue={product?.name} className={input} /></label>
      <label className={label}>Slug (web address)<input name="slug" required defaultValue={product?.slug} className={input} /></label>
      <label className={label}>SKU<input name="sku" required defaultValue={product?.sku} className={input} /></label>
      <label className={label}>
        Category
        <select name="category" defaultValue={product?.category ?? "TABLE"} className={input}>
          {Object.entries(categories).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
      </label>
      <label className={label}>
        Price (USD)
        <input name="priceCents" required inputMode="decimal" defaultValue={product ? formatPrice(product.priceCents).replace(/[$,]/g, "") : ""} className={input} />
      </label>
      <label className={label}>Description<textarea name="description" required rows={3} defaultValue={product?.description} className={input} /></label>
      <label className={label}>
        Image
        <select name="image" defaultValue={product?.images[0] ?? images[0]} className={input}>
          {images.map((src) => <option key={src} value={src}>{src.slice("/products/".length, -4).replaceAll("-", " ")}</option>)}
        </select>
      </label>
      <label className={label}>Low stock warning at<input name="lowStockThreshold" type="number" min={0} required defaultValue={product?.lowStockThreshold ?? 3} className={input} /></label>
      <label className="flex gap-2"><input name="published" type="checkbox" defaultChecked={product?.published} />Published (visible in the shop)</label>
    </>
  );
}

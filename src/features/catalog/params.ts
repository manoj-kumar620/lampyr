import { z } from "zod";

export const categories = { TABLE: "Table", FLOOR: "Floor", PENDANT: "Pendant", WALL: "Wall" } as const;
export const sorts = { newest: "Newest", "price-asc": "Price: low to high", "price-desc": "Price: high to low", name: "Name" } as const;
export const PAGE_SIZE = 8;

// Bad or unexpected query values fall back to defaults.
const schema = z.object({
  q: z.string().trim().max(80).catch(""),
  category: z.enum(["TABLE", "FLOOR", "PENDANT", "WALL"]).optional().catch(undefined),
  sort: z.enum(["newest", "price-asc", "price-desc", "name"]).catch("newest"),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});

export const parseCatalogParams = (input: Record<string, unknown>) => schema.parse(input);
export type CatalogParams = z.infer<typeof schema>;

export const formatPrice = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export function availability(stock: number, lowStockThreshold: number) {
  if (stock <= 0) return "Out of stock";
  return stock <= lowStockThreshold ? `Only ${stock} left` : "In stock";
}

import { prisma } from "@/lib/db/prisma";
import { PAGE_SIZE, type CatalogParams } from "./params";

const orderBy = {
  newest: { createdAt: "desc" },
  "price-asc": { priceCents: "asc" },
  "price-desc": { priceCents: "desc" },
  name: { name: "asc" },
} as const;

// Every query filters on published, so drafts never reach the storefront.
export async function listProducts({ q, category, sort, page }: CatalogParams) {
  const where = {
    published: true,
    category,
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" as const } },
        { description: { contains: q, mode: "insensitive" as const } },
      ],
    }),
  };
  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy: [orderBy[sort], { id: "asc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.product.count({ where }),
  ]);
  return { products, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export const featuredProducts = () =>
  prisma.product.findMany({ where: { published: true }, orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: 4 });

export const findProduct = (slug: string) => prisma.product.findFirst({ where: { slug, published: true } });

export const relatedProducts = (product: { id: string; category: "TABLE" | "FLOOR" | "PENDANT" | "WALL" }) =>
  prisma.product.findMany({ where: { published: true, category: product.category, id: { not: product.id } }, orderBy: [{ name: "asc" }], take: 4 });

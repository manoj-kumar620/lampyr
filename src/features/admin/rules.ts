import { z } from "zod";
import { lamps } from "../catalog/lamps.ts";

export const images = lamps.map((l) => `/products/${l.slug}.svg`);

// The one allowed next status for a paid order.
export const nextStatus = {
  UNFULFILLED: "PROCESSING",
  PROCESSING: "SHIPPED",
  SHIPPED: "OUT_FOR_DELIVERY",
  OUT_FOR_DELIVERY: "DELIVERED",
  DELIVERED: null,
  CANCELLED: null,
} as const;

export const canCancel = (payment: string, fulfillment: string) =>
  (payment === "PENDING" && fulfillment === "UNFULFILLED") ||
  // CANCELLED + PAID means a refund failed part way and can be retried.
  (payment === "PAID" && ["UNFULFILLED", "PROCESSING", "CANCELLED"].includes(fulfillment));

// "129.9" -> 12990, without floating point.
export function toCents(value: string) {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(value.trim());
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : NaN;
}

const price = z.string().transform(toCents).pipe(z.number({ error: "Enter a price like 49.99" }).int().min(1, "Price must be above zero"));

export const productSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  slug: z.string().trim().max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and hyphens"),
  sku: z.string().trim().min(1, "SKU is required").max(40),
  category: z.enum(["TABLE", "FLOOR", "PENDANT", "WALL"]),
  priceCents: price,
  description: z.string().trim().min(1, "Description is required").max(1000),
  image: z.string().refine((v) => images.includes(v), "Choose an image"),
  lowStockThreshold: z.coerce.number().int().min(0).max(1000),
  published: z.boolean(),
});

export const stockSchema = z.object({
  delta: z.coerce.number().int().min(-10000).max(10000).refine((n) => n !== 0, "Enter a change other than zero"),
  reason: z.enum(["RESTOCK", "ADJUSTMENT"]),
});

export const shipmentSchema = z.object({
  carrier: z.string().trim().min(1, "Carrier is required").max(60),
  trackingNumber: z.string().trim().min(1, "Tracking number is required").max(80),
});

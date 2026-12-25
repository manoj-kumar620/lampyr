import { z } from "zod";

export const MAX_QUANTITY = 10;
export const shippingLabels = { STANDARD: "Standard", EXPRESS: "Express" } as const;
export type ShippingMethod = keyof typeof shippingLabels;

export function shippingCents(method: ShippingMethod, subtotalCents: number) {
  if (method === "EXPRESS") return 2400;
  return subtotalCents >= 15000 ? 0 : 900;
}

export function totals(lines: { priceCents: number; quantity: number }[], method: ShippingMethod) {
  const subtotalCents = lines.reduce((sum, l) => sum + l.priceCents * l.quantity, 0);
  const shipping = lines.length ? shippingCents(method, subtotalCents) : 0;
  return { subtotalCents, shippingCents: shipping, taxCents: 0, totalCents: subtotalCents + shipping };
}

// Only IDs and quantities are accepted from the browser. Any price it sends is dropped.
export const itemsSchema = z
  .array(z.object({ id: z.string().min(1).max(64), quantity: z.number().int().min(1).max(MAX_QUANTITY) }))
  .max(20)
  .refine((items) => new Set(items.map((i) => i.id)).size === items.length, "Duplicate items");

const text = (label: string, max = 120) => z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

export const checkoutSchema = z.object({
  key: z.uuid(),
  items: itemsSchema.min(1, "Your cart is empty"),
  shippingMethod: z.enum(["STANDARD", "EXPRESS"]),
  email: z.email("Enter a valid email address").max(200),
  fullName: text("Full name"),
  phone: z.string().trim().max(40).optional(),
  addressLine1: text("Address"),
  addressLine2: z.string().trim().max(120).optional(),
  city: text("City"),
  region: text("State or region"),
  postalCode: text("Postal code", 20),
  country: text("Country", 60),
});

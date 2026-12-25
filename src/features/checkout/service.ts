import { createHash, createHmac, randomBytes } from "node:crypto";
import type { createPrismaClient } from "../../lib/db/client.ts";
import { checkoutSchema, itemsSchema, totals, type ShippingMethod } from "./pricing.ts";

type Db = ReturnType<typeof createPrismaClient>;

export class CheckoutError extends Error {}

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Derived from the checkout key, so a repeated submission gets the same link without storing the token.
export function trackingToken(key: string) {
  // Same lookup order as Better Auth.
  const secret = process.env.BETTER_AUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`tracking:${key}`).digest("base64url");
}

export async function quoteCart(db: Db, input: unknown, method: ShippingMethod) {
  const items = itemsSchema.parse(input);
  const products = await db.product.findMany({ where: { id: { in: items.map((i) => i.id) }, published: true } });
  const lines = items.flatMap(({ id, quantity }) => {
    const p = products.find((product) => product.id === id);
    return p ? [{ id, quantity, slug: p.slug, name: p.name, image: p.images[0], priceCents: p.priceCents, stock: p.stockQuantity }] : [];
  });
  return { lines, ...totals(lines, method) };
}

// Creates an unpaid order and reserves its stock, all or nothing.
// userId comes from the server session, never from the input.
export async function placeOrder(db: Db, input: unknown, userId: string | null = null) {
  const { key, items, shippingMethod, email, ...address } = checkoutSchema.parse(input);
  const token = trackingToken(key);

  const replay = async () => {
    const payment = await db.payment.findUnique({ where: { idempotencyKey: key }, include: { order: true } });
    if (!payment) return null;
    if (payment.order.email !== email) throw new CheckoutError("Please reload the page and try again.");
    return { token, reference: payment.order.reference };
  };
  const existing = await replay();
  if (existing) return existing;

  try {
    return await db.$transaction(async (tx) => {
      const lines = [];
      // Fixed order avoids deadlocks between concurrent checkouts.
      for (const { id, quantity } of [...items].sort((a, b) => a.id.localeCompare(b.id))) {
        const reserved = await tx.product.updateMany({
          where: { id, published: true, stockQuantity: { gte: quantity } },
          data: { stockQuantity: { decrement: quantity } },
        });
        if (reserved.count !== 1) {
          const product = await tx.product.findUnique({ where: { id } });
          throw new CheckoutError(`${product?.name ?? "An item"} does not have enough stock. Please update your cart.`);
        }
        const p = await tx.product.findUniqueOrThrow({ where: { id } });
        lines.push({ productId: id, productName: p.name, sku: p.sku, unitPriceCents: p.priceCents, priceCents: p.priceCents, quantity });
      }

      const amounts = totals(lines, shippingMethod);
      const order = await tx.order.create({
        data: {
          ...address,
          ...amounts,
          userId,
          email,
          shippingMethod,
          reference: `LMP-${randomBytes(5).toString("hex").toUpperCase()}`,
          trackingTokenHash: hashToken(token),
          items: { create: lines.map(({ priceCents, ...item }) => (void priceCents, item)) },
          payments: { create: { idempotencyKey: key, amountCents: amounts.totalCents } },
          movements: { create: lines.map((l) => ({ productId: l.productId, delta: -l.quantity, reason: "RESERVATION" as const })) },
        },
      });
      return { token, reference: order.reference };
    });
  } catch (error) {
    // A concurrent submission with the same key may have won.
    const winner = await replay();
    if (winner) return winner;
    throw error;
  }
}

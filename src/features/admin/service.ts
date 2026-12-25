// Owner operations. Callers must check authorization first (see actions.ts).
import type { createPrismaClient } from "../../lib/db/client.ts";
import { stripe } from "../../lib/payments/stripe.ts";
import { syncSession } from "../checkout/payment.ts";
import { canCancel, nextStatus, productSchema, shipmentSchema, stockSchema } from "./rules.ts";

type Db = ReturnType<typeof createPrismaClient>;

export class AdminError extends Error {}

const TRACKING_DAYS = 90;

export async function saveProduct(db: Db, id: string | null, input: unknown) {
  const { image, ...data } = productSchema.parse(input);
  const clash = await db.product.findFirst({ where: { OR: [{ slug: data.slug }, { sku: data.sku }], NOT: id ? { id } : undefined } });
  if (clash) throw new AdminError("Another product already uses that slug or SKU.");
  // Stock is deliberately not editable here; it changes through adjustStock, which keeps history.
  const product = id
    ? await db.product.update({ where: { id }, data: { ...data, images: [image] } })
    : await db.product.create({ data: { ...data, images: [image] } });
  return product.id;
}

export async function deleteProduct(db: Db, id: string) {
  await db.$transaction(async (tx) => {
    if (await tx.orderItem.findFirst({ where: { productId: id } })) {
      throw new AdminError("This product has orders. Unpublish it instead.");
    }
    await tx.inventoryMovement.deleteMany({ where: { productId: id } });
    await tx.product.delete({ where: { id } });
  });
}

export async function adjustStock(db: Db, productId: string, actorId: string, input: unknown) {
  const { delta, reason } = stockSchema.parse(input);
  await db.$transaction(async (tx) => {
    const changed = await tx.product.updateMany({
      where: { id: productId, stockQuantity: { gte: -delta } },
      data: { stockQuantity: { increment: delta } },
    });
    if (changed.count !== 1) throw new AdminError("Stock cannot go below zero.");
    await tx.inventoryMovement.create({ data: { productId, delta, reason, actorId } });
  });
}

// Moves a paid order one step forward. `from` is what the owner saw, so a stale page cannot skip a step.
export async function advanceOrder(db: Db, orderId: string, actorId: string, from: string, input: unknown) {
  const to = nextStatus[from as keyof typeof nextStatus];
  if (!to) throw new AdminError("This order cannot move further.");
  const shipment = to === "SHIPPED" ? shipmentSchema.parse(input) : null;
  const now = new Date();

  await db.$transaction(async (tx) => {
    const moved = await tx.order.updateMany({
      where: { id: orderId, paymentStatus: "PAID", fulfillmentStatus: from as keyof typeof nextStatus },
      data: {
        fulfillmentStatus: to,
        ...(to === "DELIVERED" && { trackingExpiresAt: new Date(now.getTime() + TRACKING_DAYS * 86_400_000) }),
      },
    });
    if (moved.count !== 1) throw new AdminError("The order has changed. Reload and try again.");
    if (shipment) await tx.shipment.create({ data: { ...shipment, orderId, shippedAt: now } });
    if (to === "DELIVERED") await tx.shipment.updateMany({ where: { orderId }, data: { deliveredAt: now } });
    await tx.orderStatusEvent.create({ data: { orderId, status: to, actorId } });
  });
}

export async function updateShipment(db: Db, orderId: string, input: unknown) {
  await db.shipment.update({ where: { orderId }, data: shipmentSchema.parse(input) });
}

export async function cancelOrder(db: Db, orderId: string, actorId: string) {
  const order = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { payments: true } });
  const payment = order.payments[0];
  if (!canCancel(order.paymentStatus, order.fulfillmentStatus)) throw new AdminError("This order can no longer be cancelled.");

  if (order.paymentStatus === "PENDING" && payment?.checkoutSessionId) {
    // Close the Stripe page first so it cannot be paid after stock is returned.
    let session = await stripe().checkout.sessions.retrieve(payment.checkoutSessionId);
    if (session.status === "open") session = await stripe().checkout.sessions.expire(session.id);
    await syncSession(db, session);
    if (session.status === "complete") throw new AdminError("The customer has just paid. Reload to refund instead.");
    return;
  }

  const paid = order.paymentStatus === "PAID";
  // Claim the order first so it cannot be shipped while the refund is in progress.
  const claimed = await db.order.updateMany({
    where: { id: orderId, paymentStatus: order.paymentStatus, fulfillmentStatus: order.fulfillmentStatus },
    data: { fulfillmentStatus: "CANCELLED" },
  });
  if (claimed.count !== 1) throw new AdminError("The order has changed. Reload and try again.");

  if (paid) {
    if (!payment?.paymentIntentId) throw new AdminError("No Stripe payment is recorded for this order.");
    try {
      await stripe().refunds.create({ payment_intent: payment.paymentIntentId }, { idempotencyKey: `refund:${payment.id}` });
    } catch (error) {
      if ((error as { code?: string }).code !== "charge_already_refunded") {
        throw new AdminError("Stripe could not refund the payment. The order is on hold; try the refund again.");
      }
    }
  }

  await db.$transaction(async (tx) => {
    const status = paid ? "REFUNDED" : "FAILED";
    const done = await tx.order.updateMany({
      where: { id: orderId, reservationReleasedAt: null },
      data: { paymentStatus: status, reservationReleasedAt: new Date() },
    });
    if (done.count !== 1) return; // stock already returned
    await tx.payment.updateMany({ where: { orderId }, data: { status } });
    await tx.orderStatusEvent.create({ data: { orderId, status: "CANCELLED", actorId } });
    for (const item of await tx.orderItem.findMany({ where: { orderId }, orderBy: { productId: "asc" } })) {
      await tx.product.update({ where: { id: item.productId }, data: { stockQuantity: { increment: item.quantity } } });
      await tx.inventoryMovement.create({ data: { productId: item.productId, orderId, actorId, delta: item.quantity, reason: "RELEASE" } });
    }
  });
}

// Dates are UTC and inclusive. Sales count orders that are currently paid.
export async function salesReport(db: Db, from: Date, to: Date) {
  const createdAt = { gte: from, lt: new Date(to.getTime() + 86_400_000) };
  const [orders, paid, refunded] = await Promise.all([
    db.order.count({ where: { createdAt } }),
    // ponytail: groups in memory; aggregate in SQL if the order count gets large.
    db.order.findMany({ where: { createdAt, paymentStatus: "PAID" }, select: { createdAt: true, totalCents: true }, orderBy: { createdAt: "asc" } }),
    db.order.aggregate({ where: { createdAt, paymentStatus: "REFUNDED" }, _sum: { totalCents: true } }),
  ]);
  const days = new Map<string, { orders: number; salesCents: number }>();
  for (const order of paid) {
    const day = order.createdAt.toISOString().slice(0, 10);
    const total = days.get(day) ?? { orders: 0, salesCents: 0 };
    days.set(day, { orders: total.orders + 1, salesCents: total.salesCents + order.totalCents });
  }
  return {
    orders,
    paidOrders: paid.length,
    salesCents: paid.reduce((sum, o) => sum + o.totalCents, 0),
    refundedCents: refunded._sum.totalCents ?? 0,
    days: [...days],
  };
}

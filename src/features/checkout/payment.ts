import type Stripe from "stripe";
import type { createPrismaClient } from "../../lib/db/client.ts";
import { stripe } from "../../lib/payments/stripe.ts";
import { sendOrderConfirmation } from "../email/send.ts";
import { shippingLabels } from "./pricing.ts";
import { CheckoutError, hashToken } from "./service.ts";

type Db = ReturnType<typeof createPrismaClient>;
type Tx = Parameters<Parameters<Db["$transaction"]>[0]>[0];

// Stripe requires at least 30 minutes. Fixed from order creation so retries send identical parameters.
const SESSION_MINUTES = 35;
const CREATE_WINDOW_MINUTES = 4;

const appUrl = () => process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

// Returns the Stripe Checkout URL for an unpaid order, creating the session if needed.
export async function paymentUrl(db: Db, token: string) {
  const order = await db.order.findUnique({
    where: { trackingTokenHash: hashToken(token) },
    include: { items: true, payments: true },
  });
  const payment = order?.payments[0];
  if (!order || !payment || order.paymentStatus !== "PENDING") throw new CheckoutError("This order cannot be paid.");

  if (payment.checkoutSessionId) {
    const session = await stripe().checkout.sessions.retrieve(payment.checkoutSessionId);
    if (session.status === "open" && session.url) return session.url;
    await syncSession(db, session);
    throw new CheckoutError("This payment session has ended.");
  }

  if (Date.now() - order.createdAt.getTime() > CREATE_WINDOW_MINUTES * 60_000) {
    await db.$transaction((tx) => release(tx, order.id));
    throw new CheckoutError("This order expired. Please check out again.");
  }

  const page = `${appUrl()}/checkout/confirmation/${token}`;
  const session = await stripe().checkout.sessions.create(
    {
      mode: "payment",
      allowed_payment_method_types: ["card"], // delayed methods can stay unpaid for days
      adaptive_pricing: { enabled: false }, // USD only: no conversion to the visitor's local currency
      customer_email: order.email,
      client_reference_id: order.id,
      line_items: order.items.map((item) => ({
        quantity: item.quantity,
        price_data: { currency: "usd", unit_amount: item.unitPriceCents, product_data: { name: item.productName } },
      })),
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: shippingLabels[order.shippingMethod],
            fixed_amount: { amount: order.shippingCents, currency: "usd" },
          },
        },
      ],
      expires_at: Math.floor(order.createdAt.getTime() / 1000) + SESSION_MINUTES * 60,
      success_url: page,
      cancel_url: page,
    },
    { idempotencyKey: `checkout:${payment.id}` },
  );
  await db.payment.update({ where: { id: payment.id }, data: { checkoutSessionId: session.id } });
  // The reservation may have been released or cancelled while Stripe was creating the session.
  const current = await db.order.findUniqueOrThrow({ where: { id: order.id }, select: { paymentStatus: true } });
  if (current.paymentStatus !== "PENDING") {
    await stripe().checkout.sessions.expire(session.id);
    throw new CheckoutError("This order expired. Please check out again.");
  }
  if (!session.url) throw new CheckoutError("Payment is unavailable. Please try again.");
  return session.url;
}

// Gives reserved stock back, exactly once, and only for unpaid orders.
async function release(tx: Tx, orderId: string) {
  const claimed = await tx.order.updateMany({
    where: { id: orderId, paymentStatus: "PENDING", reservationReleasedAt: null },
    data: { paymentStatus: "FAILED", fulfillmentStatus: "CANCELLED", reservationReleasedAt: new Date() },
  });
  if (claimed.count !== 1) return;
  await tx.payment.updateMany({ where: { orderId }, data: { status: "FAILED" } });
  await tx.orderStatusEvent.create({ data: { orderId, status: "CANCELLED", note: "Payment not completed" } });
  for (const item of await tx.orderItem.findMany({ where: { orderId }, orderBy: { productId: "asc" } })) {
    await tx.product.update({ where: { id: item.productId }, data: { stockQuantity: { increment: item.quantity } } });
    await tx.inventoryMovement.create({ data: { productId: item.productId, orderId, delta: item.quantity, reason: "RELEASE" } });
  }
}

// Returns stock held by abandoned checkouts, in case no webhook ever does.
export async function releaseStale(db: Db) {
  const before = (minutes: number) => new Date(Date.now() - minutes * 60_000);
  const stale = await db.order.findMany({
    where: { paymentStatus: "PENDING", reservationReleasedAt: null, createdAt: { lt: before(CREATE_WINDOW_MINUTES + 1) } },
    select: { id: true, createdAt: true, payments: { select: { checkoutSessionId: true } } },
    orderBy: { createdAt: "asc" },
    take: 20,
  });
  for (const order of stale) {
    const sessionId = order.payments[0]?.checkoutSessionId;
    try {
      if (!sessionId) await db.$transaction((tx) => release(tx, order.id));
      else if (order.createdAt < before(SESSION_MINUTES + 1)) await syncSession(db, await stripe().checkout.sessions.retrieve(sessionId));
    } catch {
      console.error("Could not release an abandoned order");
    }
  }
}

// Returns the order id only when this call is the one that marked it paid.
async function apply(tx: Tx, session: Stripe.Checkout.Session) {
  const orderId = session.client_reference_id;
  if (!orderId) return;
  if (session.status === "expired") return release(tx, orderId);
  if (session.status !== "complete" || session.payment_status !== "paid") return;

  const order = await tx.order.findUnique({ where: { id: orderId } });
  if (!order) return;
  if (session.currency !== "usd" || session.amount_total !== order.totalCents) {
    console.error(`Payment amount mismatch for order ${order.reference}`);
    return;
  }
  const paid = await tx.order.updateMany({
    where: { id: orderId, paymentStatus: "PENDING" },
    data: { paymentStatus: "PAID" },
  });
  if (paid.count !== 1) {
    // Money arrived for an order whose stock was already given back: the owner has to refund it in Stripe.
    if (order.paymentStatus === "FAILED") console.error(`Payment received for cancelled order ${order.reference}; refund it in Stripe`);
    return;
  }
  const intent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  await tx.payment.updateMany({
    where: { orderId },
    data: { status: "PAID", checkoutSessionId: session.id, paymentIntentId: intent },
  });
  return orderId;
}

// Used when the customer returns from Stripe, in case the webhook is late or not forwarded.
export async function syncSession(db: Db, session: Stripe.Checkout.Session) {
  const paid = await db.$transaction((tx) => apply(tx, session));
  if (paid) await sendOrderConfirmation(db, paid);
}

const handled = ["checkout.session.completed", "checkout.session.async_payment_succeeded", "checkout.session.expired"];

export async function handleStripeEvent(db: Db, event: Stripe.Event) {
  if (!handled.includes(event.type)) return;
  let paid: string | void = undefined;
  try {
    // The event row and its effects commit together, so a failed attempt can be retried.
    paid = await db.$transaction(async (tx) => {
      await tx.webhookEvent.create({ data: { id: event.id, type: event.type } });
      return apply(tx, event.data.object as Stripe.Checkout.Session);
    });
  } catch (error) {
    if (await db.webhookEvent.findUnique({ where: { id: event.id } })) return; // duplicate delivery
    throw error;
  }
  // After the commit, so an email is only sent for a saved payment.
  if (paid) await sendOrderConfirmation(db, paid);
}

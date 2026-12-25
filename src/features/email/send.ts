import { createTransport } from "nodemailer";
import type { createPrismaClient } from "../../lib/db/client.ts";
import { trackingToken } from "../checkout/service.ts";
import { deliverable, orderEmail } from "./order-email.ts";

// Never throws: a mail problem must not undo or block a paid order.
// ponytail: one attempt, no queue; add retries if a missed email starts to matter.
export async function sendOrderConfirmation(db: ReturnType<typeof createPrismaClient>, orderId: string) {
  const { SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
  if (!user || !pass) return;
  try {
    const order = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true, payments: true } });
    if (!deliverable(order.email)) return;
    const link = `${process.env.BETTER_AUTH_URL ?? "http://localhost:3000"}/checkout/confirmation/${trackingToken(order.payments[0].idempotencyKey)}`;
    const transport = createTransport({ service: "gmail", auth: { user, pass }, connectionTimeout: 8000, socketTimeout: 8000 });
    await transport.sendMail({ from: { name: "Lampyr", address: user }, to: order.email, ...orderEmail(order, link) });
  } catch (error) {
    console.error("Order email failed:", error instanceof Error ? error.name : "unknown");
  }
}

import { handleStripeEvent } from "@/features/checkout/payment";
import { prisma } from "@/lib/db/prisma";
import { stripe } from "@/lib/payments/stripe";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook is not configured", { status: 503 });

  let event;
  try {
    // Signature is checked against the raw body.
    event = stripe().webhooks.constructEvent(await request.text(), request.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }
  await handleStripeEvent(prisma, event);
  return Response.json({ received: true });
}

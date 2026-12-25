import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { payAction } from "@/features/checkout/actions";
import { syncSession } from "@/features/checkout/payment";
import { hashToken } from "@/features/checkout/service";
import { CopyLink } from "@/features/site/forms";
import { OrderView } from "@/features/tracking/order-view";
import { prisma } from "@/lib/db/prisma";
import { stripe } from "@/lib/payments/stripe";

// The URL is the secret: keep it out of search engines and referrer headers.
export const metadata: Metadata = { title: "Your order | Lampyr", robots: { index: false }, referrer: "no-referrer" };

const findOrder = (token: string) =>
  prisma.order.findFirst({
    where: {
      trackingTokenHash: hashToken(token),
      OR: [{ trackingExpiresAt: null }, { trackingExpiresAt: { gt: new Date() } }],
    },
    include: {
      items: { include: { product: { select: { images: true } } } },
      payments: true,
      shipment: true,
      events: { select: { status: true, createdAt: true }, orderBy: { createdAt: "asc" } },
    },
  });

export default async function ConfirmationPage({ params, searchParams }: PageProps<"/checkout/confirmation/[token]">) {
  const { token } = await params;
  let order = await findOrder(token);
  if (!order) notFound();

  // Ask Stripe directly: the browser returning here proves nothing.
  const sessionId = order.payments[0]?.checkoutSessionId;
  if (order.paymentStatus === "PENDING" && sessionId) {
    try {
      await syncSession(prisma, await stripe().checkout.sessions.retrieve(sessionId));
      order = (await findOrder(token))!;
    } catch {
      console.error("Could not check payment status");
    }
  }

  return (
    <OrderView
      order={order}
      aside={
        <>
          <p className="text-sm text-stone-600">Save this page&apos;s link. You can return to it to track delivery.</p>
          <CopyLink />
          <Link href="/products" className="btn">Continue shopping</Link>
        </>
      }
    >
      {(await searchParams).error && <p role="alert" className="card p-4 text-red-700">We could not start the payment.</p>}
      {order.paymentStatus === "PENDING" && (
        <form action={payAction.bind(null, token)} className="card flex flex-wrap items-center justify-between gap-3 p-5">
          <p className="font-semibold text-midnight">Finish your payment to confirm the order.</p>
          <button type="submit" className="btn">Pay now</button>
        </form>
      )}
    </OrderView>
  );
}

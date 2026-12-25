import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderView } from "@/features/tracking/order-view";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = { title: "Your order | Lampyr", robots: { index: false } };

export default async function AccountOrderPage({ params }: PageProps<"/account/orders/[id]">) {
  const user = await requireUser();
  const order = await prisma.order.findFirst({
    where: { id: (await params).id, userId: user.id }, // someone else's order is simply not found
    include: {
      items: { include: { product: { select: { images: true } } } },
      shipment: true,
      events: { select: { status: true, createdAt: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  return (
    <OrderView order={order} aside={<Link href="/account" className="btn">All my orders</Link>}>
      {order.paymentStatus === "PENDING" && <p className="card p-5">To pay for this order, open the order link from your confirmation page.</p>}
    </OrderView>
  );
}

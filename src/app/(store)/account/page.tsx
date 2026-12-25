import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { signOutAction } from "@/features/account/actions";
import { AddOrder } from "@/features/account/add-order";
import { Badge } from "@/features/admin/badge";
import { formatPrice } from "@/features/catalog/params";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = { title: "My orders | Lampyr", robots: { index: false } };

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export default async function AccountPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50, // ponytail: newest 50, paginate if anyone orders more
    include: { items: { include: { product: { select: { images: true } } } } },
  });
  const paid = orders.filter((o) => o.paymentStatus === "PAID");
  const stats = [
    ["Orders", orders.length],
    ["On the way", paid.filter((o) => !["DELIVERED", "CANCELLED"].includes(o.fulfillmentStatus)).length],
    ["Delivered", paid.filter((o) => o.fulfillmentStatus === "DELIVERED").length],
  ];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-lavender px-6 py-8 text-midnight md:px-10">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold md:text-4xl">My orders</h1>
          <p className="break-words">Signed in as {user.name} ({user.email})</p>
        </div>
        <form action={signOutAction}><button type="submit" className="btn-ghost">Sign out</button></form>
      </header>
      <dl className="grid grid-cols-3 gap-3">
        {stats.map(([name, value]) => (
          <div key={name} className="card p-4 md:p-5"><dt className="text-sm text-stone-600">{name}</dt><dd className="font-display text-3xl font-extrabold text-midnight">{value}</dd></div>
        ))}
      </dl>
      <div className="grid items-start gap-6 lg:grid-cols-[1.7fr_1fr]">
        {orders.length === 0 ? (
          <div className="card flex flex-col items-center gap-4 px-6 py-14 text-center">
            <p className="text-lg">No orders here yet.</p>
            <Link href="/products" className="btn">Browse lamps</Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {orders.map((order) => (
              <li key={order.id}>
                <Link href={`/account/orders/${order.id}`} className="card flex flex-wrap items-center gap-4 p-4 hover:shadow-lift">
                  <Image src={order.items[0].product.images[0]} alt="" width={72} height={72} className="rounded-2xl" />
                  <span className="min-w-40 flex-1">
                    <span className="block font-display font-bold text-midnight">{order.reference}</span>
                    <span className="block text-sm text-stone-600">{date.format(order.createdAt)} · {order.items.map((i) => `${i.quantity} × ${i.productName}`).join(", ")}</span>
                  </span>
                  <span className="flex flex-wrap items-center gap-2">
                    <Badge value={order.paymentStatus} />
                    <Badge value={order.fulfillmentStatus} />
                    <span className="font-bold text-midnight">{formatPrice(order.totalCents)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <aside aria-label="Add an earlier order" className="card flex flex-col gap-3 p-6">
          <h2 className="text-xl font-extrabold text-midnight">Add an earlier order</h2>
          <p className="text-sm text-stone-600">Ordered as a guest? Paste that order&apos;s link to see it here.</p>
          <AddOrder />
        </aside>
      </div>
    </div>
  );
}

import Link from "next/link";
import { z } from "zod";
import { Badge } from "@/features/admin/badge";
import { input } from "@/features/admin/product-fields";
import { formatPrice } from "@/features/catalog/params";
import { Pagination } from "@/features/site/pagination";
import { SearchField } from "@/features/site/search-field";
import { requireOwner } from "@/lib/auth/require-owner";
import { prisma } from "@/lib/db/prisma";

const payments = ["PENDING", "PAID", "FAILED", "REFUNDED"] as const;
const fulfillments = ["UNFULFILLED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"] as const;
const filters = z.object({
  q: z.string().trim().max(100).catch(""),
  payment: z.enum(payments).optional().catch(undefined),
  status: z.enum(fulfillments).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
});

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireOwner();
  const { q, payment, status, page } = filters.parse(await searchParams);
  const where = {
    paymentStatus: payment,
    fulfillmentStatus: status,
    ...(q && { OR: [{ reference: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }] }),
  };
  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * 20, take: 20 }),
    prisma.order.count({ where }),
  ]);
  const href = (n: number) => ({ pathname: "/admin/orders", query: { q, ...(payment && { payment }), ...(status && { status }), page: n } });

  return (
    <>
      <h1 className="text-3xl font-extrabold text-midnight">Orders</h1>
      <form action="/admin/orders" className="card flex flex-wrap items-end gap-3 p-4">
        <SearchField label="Reference or email" placeholder="Search by reference or email" defaultValue={q} />
        <label className="flex flex-col gap-1">Payment<select name="payment" defaultValue={payment ?? ""} className={input}><option value="">All</option>{payments.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="flex flex-col gap-1">Delivery<select name="status" defaultValue={status ?? ""} className={input}><option value="">All</option>{fulfillments.map((s) => <option key={s}>{s}</option>)}</select></label>
        <button type="submit" className="btn">Filter</button>
      </form>
      <p role="status">{total} found</p>
      <ul className="card divide-y divide-stone-100 px-5">
        {orders.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
            <Link href={`/admin/orders/${o.id}`} className="min-w-40 flex-1 font-semibold text-violet-deep underline">{o.reference}</Link>
            <span>{o.createdAt.toISOString().slice(0, 10)}</span>
            <span>{formatPrice(o.totalCents)}</span>
            <span className="flex gap-2"><Badge value={o.paymentStatus} /><Badge value={o.fulfillmentStatus} /></span>
          </li>
        ))}
      </ul>
      <Pagination page={page} pages={Math.ceil(total / 20)} href={href} />
    </>
  );
}

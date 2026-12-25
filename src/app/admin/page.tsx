import Link from "next/link";
import { z } from "zod";
import { Badge } from "@/features/admin/badge";
import { input } from "@/features/admin/product-fields";
import { salesReport } from "@/features/admin/service";
import { formatPrice } from "@/features/catalog/params";
import { requireOwner } from "@/lib/auth/require-owner";
import { prisma } from "@/lib/db/prisma";

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const owner = await requireOwner();
  const query = await searchParams;
  const day = (value: unknown, fallback: Date) => z.iso.date().catch(fallback.toISOString().slice(0, 10)).parse(value);
  const to = day(query.to, daysAgo(0));
  const from = day(query.from, daysAgo(29));
  const [report, recent, products] = await Promise.all([
    salesReport(prisma, new Date(from), new Date(to)),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.product.findMany({ where: { published: true }, orderBy: { stockQuantity: "asc" } }),
  ]);
  const low = products.filter((p) => p.stockQuantity <= p.lowStockThreshold);
  const stats = [["Orders", report.orders], ["Paid orders", report.paidOrders], ["Gross sales", formatPrice(report.salesCents)], ["Refunded", formatPrice(report.refundedCents)]];

  return (
    <>
      <h1 className="text-3xl font-extrabold text-midnight">Dashboard</h1>
      <p className="text-stone-600">Signed in as {owner.email}.</p>
      <form action="/admin" className="card flex flex-wrap items-end gap-3 p-4">
        <label className="flex flex-col gap-1">From<input type="date" name="from" defaultValue={from} className={input} /></label>
        <label className="flex flex-col gap-1">To<input type="date" name="to" defaultValue={to} className={input} /></label>
        <button type="submit" className="btn">Show</button>
      </form>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([name, value]) => (
          <div key={name} className="card border-t-4 border-violet p-5"><dt className="text-sm text-stone-600">{name}</dt><dd className="font-display text-2xl font-extrabold text-midnight md:text-3xl">{value}</dd></div>
        ))}
      </dl>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-5 xl:col-span-2">
          <h2 className="mb-3 text-xl font-bold text-midnight">Sales by day (UTC)</h2>
          {report.days.length === 0 ? <p>No paid orders in this period.</p> : (
            <table className="w-full text-left text-sm">
              <thead><tr className="text-stone-600"><th className="py-1">Date</th><th>Orders</th><th><span className="sr-only">Share of best day</span></th><th className="text-right">Sales</th></tr></thead>
              <tbody>
                {report.days.map(([date, d]) => (
                  <tr key={date} className="border-t border-stone-100">
                    <td className="py-2 whitespace-nowrap">{date}</td>
                    <td>{d.orders}</td>
                    <td className="w-2/5 px-2"><div aria-hidden="true" className="h-2 rounded-full bg-violet" style={{ width: `${(d.salesCents / Math.max(...report.days.map(([, x]) => x.salesCents))) * 100}%` }} /></td>
                    <td className="text-right font-semibold">{formatPrice(d.salesCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className="card p-5">
          <h2 className="mb-3 text-xl font-bold text-midnight">Recent orders</h2>
          {recent.length === 0 ? <p>No orders yet.</p> : (
            <ul className="divide-y divide-stone-100">
              {recent.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-2 py-2">
                  <Link href={`/admin/orders/${o.id}`} className="mr-auto font-semibold text-violet-deep underline">{o.reference}</Link>
                  <span className="text-sm">{formatPrice(o.totalCents)}</span>
                  <Badge value={o.paymentStatus} />
                  <Badge value={o.fulfillmentStatus} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-5">
          <h2 className="mb-3 text-xl font-bold text-midnight">Low stock</h2>
          {low.length === 0 ? <p>Nothing is running low.</p> : (
            <ul className="divide-y divide-stone-100">
              {low.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 py-2">
                  <Link href={`/admin/products/${p.id}`} className="font-semibold text-violet-deep underline">{p.name}</Link>
                  <Badge value={p.stockQuantity === 0 ? "FAILED" : "PENDING"} label={`${p.stockQuantity} left`} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

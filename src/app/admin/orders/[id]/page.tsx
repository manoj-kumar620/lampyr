import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { advanceOrderAction, cancelOrderAction, updateShipmentAction } from "@/features/admin/actions";
import { Badge } from "@/features/admin/badge";
import { input } from "@/features/admin/product-fields";
import { canCancel, nextStatus } from "@/features/admin/rules";
import { ActionForm } from "@/features/admin/ui";
import { formatPrice } from "@/features/catalog/params";
import { Summary } from "@/features/checkout/summary";
import { requireOwner } from "@/lib/auth/require-owner";
import { prisma } from "@/lib/db/prisma";

function ShipmentFields({ carrier, trackingNumber }: { carrier?: string; trackingNumber?: string }) {
  return (
    <>
      <label className="flex flex-col gap-1">Carrier<input name="carrier" required defaultValue={carrier} className={input} /></label>
      <label className="flex flex-col gap-1">Tracking number<input name="trackingNumber" required defaultValue={trackingNumber} className={input} /></label>
    </>
  );
}

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireOwner();
  const order = await prisma.order.findUnique({
    where: { id: (await params).id },
    include: { items: { include: { product: { select: { images: true } } } }, shipment: true, events: { orderBy: { createdAt: "asc" } } },
  });
  if (!order) notFound();
  const { paymentStatus: payment, fulfillmentStatus: status, shipment } = order;
  const next = payment === "PAID" ? nextStatus[status] : null;

  const heading = "mb-3 text-lg font-bold text-midnight";

  return (
    <>
      <div>
        <Link href="/admin/orders" className="text-sm font-semibold text-violet-deep hover:underline">← All orders</Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-extrabold text-midnight">Order {order.reference}</h1>
          <Badge value={payment} label={`Payment ${payment}`} />
          <Badge value={status} label={`Delivery ${status.replaceAll("_", " ")}`} />
        </div>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6">
          <section className="card p-5">
            <h2 className={heading}>Items</h2>
            <ul className="mb-4 divide-y divide-stone-100 border-b border-stone-100">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-3">
                  <Image src={i.product.images[0]} alt="" width={56} height={56} className="rounded-xl" />
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{i.productName}</span><span className="text-sm text-stone-600">{i.sku} · {i.quantity} × {formatPrice(i.unitPriceCents)}</span></span>
                  <span className="font-semibold">{formatPrice(i.quantity * i.unitPriceCents)}</span>
                </li>
              ))}
            </ul>
            <div className="[&>div]:max-w-none"><Summary {...order} /></div>
          </section>
          <section className="card p-5">
            <h2 className={heading}>History</h2>
            <ol className="ml-2 flex flex-col gap-4 border-l-2 border-lavender pl-5">
              {order.events.map((e) => (
                <li key={e.id} className="relative flex flex-wrap items-center gap-2">
                  <span aria-hidden="true" className="absolute -left-[1.7rem] h-3 w-3 rounded-full bg-violet-deep" />
                  <Badge value={e.status} />
                  <span className="text-sm text-stone-600">{e.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          {next && (
            <section className="card border-t-4 border-violet p-5">
              <h2 className={heading}>Next step</h2>
              <ActionForm key={next} action={advanceOrderAction.bind(null, order.id, status)} submit={`Mark as ${next.replaceAll("_", " ").toLowerCase()}`}>
                {next === "SHIPPED" && <ShipmentFields />}
              </ActionForm>
            </section>
          )}
          <section className="card p-5">
            <h2 className={heading}>Customer</h2>
            <address className="break-words not-italic">
              <p className="font-semibold">{order.fullName}</p>
              <p>{order.email}</p>
              {order.phone && <p>{order.phone}</p>}
              <div className="mt-3 border-t border-stone-100 pt-3 text-stone-600">
                {[order.addressLine1, order.addressLine2, `${order.city}, ${order.region} ${order.postalCode}`, order.country].filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
              </div>
            </address>
          </section>
          {shipment && (
            <section className="card p-5">
              <h2 className={heading}>Shipment</h2>
              <ActionForm action={updateShipmentAction.bind(null, order.id)} submit="Update shipment">
                <ShipmentFields carrier={shipment.carrier} trackingNumber={shipment.trackingNumber} />
              </ActionForm>
            </section>
          )}
          {canCancel(payment, status) && (
            <section className="card border border-coral p-5">
              <h2 className={heading}>{payment === "PAID" ? "Cancel and refund" : "Cancel order"}</h2>
              <ActionForm action={cancelOrderAction.bind(null, order.id)} submit={payment === "PAID" ? `Refund ${formatPrice(order.totalCents)} and cancel` : "Cancel order"}>
                <label className="flex gap-2"><input type="checkbox" required />I confirm this cannot be undone</label>
              </ActionForm>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

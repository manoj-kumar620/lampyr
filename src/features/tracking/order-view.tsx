import Image from "next/image";
import { formatPrice } from "../catalog/params";
import { Summary } from "../checkout/summary";
import { OrderProgress } from "./order-progress";

type Order = Parameters<typeof OrderProgress>[0] & {
  reference: string;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  items: { id: string; productName: string; quantity: number; unitPriceCents: number; product: { images: string[] } }[];
};

// Deliberately no address or email: the confirmation link may be shared.
export function OrderView({ order, children, aside }: { order: Order; children?: React.ReactNode; aside: React.ReactNode }) {
  const cancelled = order.paymentStatus === "PAID" && order.fulfillmentStatus === "CANCELLED";
  const [message, tone, mark] = cancelled
    ? ["This order was cancelled. Your refund is being processed.", "bg-coral", "!"]
    : {
        PAID: ["Payment received. Thank you!", "bg-mint", "✓"],
        PENDING: ["Awaiting payment.", "bg-[#ffe9b8]", "…"],
        FAILED: ["This order was cancelled because payment was not completed.", "bg-coral", "!"],
        REFUNDED: ["This order was refunded.", "bg-lavender", "↩"],
      }[order.paymentStatus];

  return (
    <div className="flex flex-col gap-6">
      <header className={`rise flex flex-col items-center gap-3 rounded-[2rem] px-5 py-10 text-center text-midnight ${tone}`}>
        <span aria-hidden="true" className="pop grid h-16 w-16 place-items-center rounded-full bg-white text-3xl font-bold">{mark}</span>
        <h1 className="text-4xl font-extrabold">Your order</h1>
        <p role="status" className="text-lg font-semibold">{message}</p>
        <p className="rounded-full bg-white px-5 py-2 text-sm">Reference <strong>{order.reference}</strong></p>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6">
          {children}
          <OrderProgress {...order} />
          <section className="card p-5 md:p-7">
            <h2 className="mb-3 text-xl font-extrabold text-midnight">Items</h2>
            <ul className="divide-y divide-stone-100">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3">
                  <Image src={item.product.images[0]} alt="" width={72} height={72} className="rounded-2xl" />
                  <span className="flex-1"><span className="block font-display font-bold text-midnight">{item.productName}</span><span className="text-sm text-stone-600">Qty {item.quantity}</span></span>
                  <span className="font-semibold">{formatPrice(item.unitPriceCents * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside aria-label="Order summary" className="card flex flex-col gap-4 p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-extrabold text-midnight">Order summary</h2>
          <div className="[&>div]:max-w-none"><Summary {...order} /></div>
          {aside}
        </aside>
      </div>
    </div>
  );
}

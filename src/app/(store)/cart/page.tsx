"use client";

import Image from "next/image";
import Link from "next/link";
import { setQuantity, useCart } from "@/features/cart/store";
import { useQuote } from "@/features/cart/use-quote";
import { formatPrice } from "@/features/catalog/params";
import { MAX_QUANTITY } from "@/features/checkout/pricing";
import { Summary } from "@/features/checkout/summary";
import { Icon } from "@/features/site/icons";

const FREE_FROM = 15000;

export default function CartPage() {
  const items = useCart();
  const { quote, failed } = useQuote(items, "STANDARD");

  let body;
  if (failed) body = <p role="alert" className="card p-6">We could not load your cart. Reload to try again.</p>;
  else if (!items || (items.length > 0 && !quote)) body = <div role="status" className="skeleton shimmer h-48"><span className="sr-only">Loading your cart…</span></div>;
  else if (items.length === 0)
    body = (
      <div className="card flex flex-col items-center gap-4 px-6 py-16 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-lavender text-violet-deep"><Icon name="bag" className="h-9 w-9" /></span>
        <p className="text-lg">Your cart is empty.</p>
        <Link href="/products" className="btn">Browse lamps</Link>
      </div>
    );
  else {
    // Ignore lines removed since the last quote.
    const lines = quote!.lines.flatMap((line) => {
      const item = items.find((i) => i.id === line.id);
      return item ? [{ ...line, quantity: item.quantity }] : [];
    });
    const missing = items.filter((i) => !quote!.lines.some((l) => l.id === i.id));
    const short = lines.some((l) => l.quantity > l.stock);
    const toFree = Math.max(0, FREE_FROM - quote!.subtotalCents);
    body = (
      <div className="grid items-start gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="flex flex-col gap-4">
          <div className="rounded-3xl bg-mint p-5 text-midnight">
            <p className="text-sm font-semibold">{toFree ? `Add ${formatPrice(toFree)} more for free standard shipping.` : "You have free standard shipping."}</p>
            <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-violet-deep motion-safe:transition-all motion-safe:duration-500" style={{ width: `${Math.min(100, (quote!.subtotalCents / FREE_FROM) * 100)}%` }} />
            </div>
          </div>
          <ul className="stagger flex flex-col gap-4">
            {lines.map((line) => (
              <li key={line.id} className="card flex gap-4 p-4">
                <Image src={line.image} alt="" width={120} height={120} className="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link href={`/products/${line.slug}`} className="font-display text-lg font-bold text-midnight underline-offset-4 hover:underline">{line.name}</Link>
                      <p className="text-sm text-stone-600">{formatPrice(line.priceCents)} each</p>
                    </div>
                    <p className="font-bold text-midnight">{formatPrice(line.priceCents * line.quantity)}</p>
                  </div>
                  {line.quantity > line.stock && <p className="text-sm text-red-700">Only {line.stock} available.</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-sm">
                      Qty
                      <select aria-label={`Quantity of ${line.name}`} value={line.quantity} onChange={(e) => setQuantity(line.id, Number(e.target.value))} className="field">
                        {Array.from({ length: Math.max(line.quantity, Math.min(line.stock, MAX_QUANTITY)) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
                      </select>
                    </label>
                    <button type="button" onClick={() => setQuantity(line.id, 0)} aria-label={`Remove ${line.name}`} className="text-sm font-semibold text-violet-deep hover:underline">Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {missing.length > 0 && (
            <p className="text-red-700">
              Some items are no longer available.{" "}
              <button type="button" onClick={() => missing.forEach((m) => setQuantity(m.id, 0))} className="underline">Remove them</button>
            </p>
          )}
        </div>
        <aside aria-label="Order summary" className="card flex flex-col gap-4 p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-extrabold text-midnight">Order summary</h2>
          <div className="[&>div]:max-w-none"><Summary {...quote!} /></div>
          {!short && missing.length === 0 && <Link href="/checkout" className="btn">Checkout</Link>}
          <Link href="/products" className="text-center text-sm font-semibold text-violet-deep hover:underline">Continue shopping</Link>
          <p className="text-center text-xs text-stone-600">Secure test payment by Stripe. No real money is taken.</p>
        </aside>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-4xl font-extrabold text-midnight">Your cart</h1>
      {body}
    </div>
  );
}

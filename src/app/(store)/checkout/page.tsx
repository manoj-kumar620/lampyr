"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createAuthClient } from "better-auth/react";
import { useRef, useState } from "react";
import { clearCart, useCart } from "@/features/cart/store";
import { useQuote } from "@/features/cart/use-quote";
import { formatPrice } from "@/features/catalog/params";
import { placeOrderAction } from "@/features/checkout/actions";
import { shippingCents, shippingLabels, type ShippingMethod } from "@/features/checkout/pricing";
import { Summary } from "@/features/checkout/summary";

const authClient = createAuthClient();

type Field = { name: string; label: string; type?: string; autoComplete: string; required?: boolean; wide?: boolean };

const contact: Field[] = [
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "phone", label: "Phone (optional)", type: "tel", autoComplete: "tel" },
];
const address: Field[] = [
  { name: "fullName", label: "Full name", autoComplete: "name", required: true, wide: true },
  { name: "addressLine1", label: "Address", autoComplete: "address-line1", required: true, wide: true },
  { name: "addressLine2", label: "Apartment, suite (optional)", autoComplete: "address-line2", wide: true },
  { name: "city", label: "City", autoComplete: "address-level2", required: true },
  { name: "region", label: "State or region", autoComplete: "address-level1", required: true },
  { name: "postalCode", label: "Postal code", autoComplete: "postal-code", required: true },
  { name: "country", label: "Country", autoComplete: "country-name", required: true },
];

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${number}`} className="card p-5 md:p-7">
      <h2 id={`step-${number}`} className="mb-4 flex items-center gap-3 text-xl font-extrabold text-midnight">
        <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-violet-deep text-sm text-white">{number}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Fields({ fields }: { fields: Field[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(({ label, wide, ...input }) => (
        <label key={input.name} className={`flex flex-col gap-1 text-sm font-semibold ${wide ? "sm:col-span-2" : ""}`}>
          {label}
          <input {...input} className="field w-full font-normal" />
        </label>
      ))}
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const session = authClient.useSession();
  const items = useCart();
  const [method, setMethod] = useState<ShippingMethod>("STANDARD");
  const { quote, failed } = useQuote(items, method);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const attempt = useRef({ body: "", key: "" });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = { ...Object.fromEntries(new FormData(event.currentTarget)), items, shippingMethod: method };
    // A repeat of the same order reuses its key; any change makes a new order.
    const body = JSON.stringify(details);
    if (attempt.current.body !== body) attempt.current = { body, key: crypto.randomUUID() };
    setPending(true);
    setError("");
    const result = await placeOrderAction({ ...details, key: attempt.current.key }).catch(() => ({ ok: false as const, error: "Connection problem. Please try again." }));
    if (!result.ok) {
      setError(result.error);
      setPending(false);
      return;
    }
    clearCart();
    if (result.payUrl) window.location.assign(result.payUrl);
    else router.push(`/checkout/confirmation/${result.token}`);
  }

  if (failed) return <p role="alert" className="card p-6">We could not load checkout. Reload to try again.</p>;
  if (pending && !items?.length) return <p role="status" className="card p-6">Order placed. Loading…</p>;
  if (items?.length === 0) return <p className="card p-6">Your cart is empty. <Link href="/products" className="underline">Browse lamps</Link></p>;
  if (!items || !quote) return <div role="status" className="skeleton shimmer h-64"><span className="sr-only">Loading checkout…</span></div>;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/cart" className="text-sm font-semibold text-violet-deep hover:underline">← Back to cart</Link>
        <h1 className="text-4xl font-extrabold text-midnight">Checkout</h1>
        <p className="text-sm text-stone-600">Demo store: use made-up details. You pay on Stripe&apos;s test page with card 4242 4242 4242 4242.</p>
        {!session.isPending && (
          <p className="text-sm">
            {session.data ? "This order will be saved to your account." : <><Link href="/account/login?next=checkout" className="font-semibold text-violet-deep underline">Sign in</Link> to save this order to your account, or continue as a guest.</>}
          </p>
        )}
      </div>
      <form method="post" onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-4">
          <Step number={1} title="Contact"><Fields fields={contact} /></Step>
          <Step number={2} title="Delivery address"><Fields fields={address} /></Step>
          <Step number={3} title="Shipping">
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Shipping method</legend>
              {(Object.keys(shippingLabels) as ShippingMethod[]).map((value) => {
                const cost = shippingCents(value, quote.subtotalCents);
                return (
                  <label key={value} className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-midnight/10 p-4 has-checked:border-violet-deep has-checked:bg-lavender">
                    <input type="radio" name="shipping" checked={method === value} onChange={() => setMethod(value)} className="h-5 w-5 accent-violet-deep" />
                    <span className="flex-1 font-semibold text-midnight">{shippingLabels[value]}</span>
                    <span className="text-sm font-bold">{cost ? formatPrice(cost) : "Free"}</span>
                  </label>
                );
              })}
            </fieldset>
          </Step>
        </div>
        <aside aria-label="Order summary" className="card flex flex-col gap-4 p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-extrabold text-midnight">Your order</h2>
          <ul className="flex flex-col gap-3 border-b border-midnight/10 pb-4">
            {quote.lines.map((line) => (
              <li key={line.id} className="flex items-center gap-3">
                <Image src={line.image} alt="" width={56} height={56} className="rounded-xl" />
                <span className="flex-1 text-sm"><span className="block font-semibold text-midnight">{line.name}</span>Qty {line.quantity}</span>
                <span className="text-sm font-semibold">{formatPrice(line.priceCents * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="[&>div]:max-w-none"><Summary {...quote} /></div>
          <p role="alert" className="text-sm text-red-700 empty:hidden">{error}</p>
          <button type="submit" disabled={pending} className="btn w-full">{pending ? "Placing order…" : "Place order and pay"}</button>
          <p className="text-center text-xs text-stone-600">Secure test payment by Stripe. No real money is taken.</p>
        </aside>
      </form>
    </div>
  );
}

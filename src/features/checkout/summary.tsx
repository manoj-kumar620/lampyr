import { formatPrice } from "../catalog/params";

export function Summary({ subtotalCents, shippingCents, totalCents }: { subtotalCents: number; shippingCents: number; totalCents: number }) {
  return (
    <div className="w-full max-w-xs">
    <dl className="grid grid-cols-2 gap-1">
      <dt>Subtotal</dt>
      <dd className="text-right">{formatPrice(subtotalCents)}</dd>
      <dt>Shipping</dt>
      <dd className="text-right">{shippingCents ? formatPrice(shippingCents) : "Free"}</dd>
      <dt className="font-semibold">Total</dt>
      <dd className="text-right font-semibold">{formatPrice(totalCents)}</dd>
    </dl>
    <p className="text-sm text-stone-600">Tax is not included in this demo.</p>
    </div>
  );
}

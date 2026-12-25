import Stripe from "stripe";

let client: Stripe | undefined;

export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  // Demo store: refuse anything that could move real money.
  if (!key || !/^(sk|rk)_test_/.test(key)) throw new Error("STRIPE_SECRET_KEY must be a Stripe test key");
  return (client ??= new Stripe(key));
}

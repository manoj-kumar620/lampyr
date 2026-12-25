import { expect, test } from "vitest";
import { checkoutSchema, itemsSchema, shippingCents, totals } from "@/features/checkout/pricing";

test("shipping: $9, free from $150, express $24", () => {
  expect([shippingCents("STANDARD", 14999), shippingCents("STANDARD", 15000), shippingCents("EXPRESS", 99999)]).toEqual([900, 0, 2400]);
});

test("totals add up in cents", () => {
  expect(totals([{ priceCents: 7900, quantity: 2 }], "EXPRESS")).toEqual({ subtotalCents: 15800, shippingCents: 2400, taxCents: 0, totalCents: 18200 });
});

test("rejects bad quantities and duplicates, and drops client prices", () => {
  for (const quantity of [0, -1, 1.5, 11]) expect(itemsSchema.safeParse([{ id: "a", quantity }]).success).toBe(false);
  expect(itemsSchema.safeParse([{ id: "a", quantity: 1 }, { id: "a", quantity: 1 }]).success).toBe(false);
  expect(itemsSchema.parse([{ id: "a", quantity: 1, priceCents: 1 }])).toEqual([{ id: "a", quantity: 1 }]);
  expect(checkoutSchema.safeParse({}).success).toBe(false);
});

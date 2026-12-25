import { expect, test } from "vitest";
import { deliverable, orderEmail } from "./order-email";

test("shows the order, its link and totals, with names escaped", () => {
  const email = orderEmail(
    { reference: "LMP-1", fullName: "<img src=x>", email: "a@b.co", subtotalCents: 10000, shippingCents: 900, totalCents: 10900, items: [{ productName: "Halo", quantity: 2, unitPriceCents: 5000 }] },
    "https://shop.test/checkout/confirmation/abc",
  );
  expect(email.subject).toContain("LMP-1");
  expect(email.text).toContain("2 × Halo: $100.00");
  expect(email.text).toContain("Total: $109.00");
  expect(email.html).toContain('href="https://shop.test/checkout/confirmation/abc"');
  expect(email.html).not.toContain("<img");
});

test("never mails reserved test addresses", () => {
  expect(["a@example.test", "a@example.com"].map(deliverable)).toEqual([false, false]);
  expect(deliverable("someone@gmail.com")).toBe(true);
});

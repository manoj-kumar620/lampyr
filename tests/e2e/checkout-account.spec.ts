// Named "checkout-*" so it runs after the catalogue tests: it publishes a temporary product.
import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { placeOrder } from "../../src/features/checkout/service.ts";
import { createUser } from "../../src/lib/auth/create-user.ts";
import { createPrismaClient } from "../../src/lib/db/client.ts";
import { expectAccessible } from "./axe.ts";

try {
  process.loadEnvFile(".env.local");
} catch {
  // CI provides the variables directly.
}

test("customer signs up, sees only their own orders, and can sign out", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 500, "sign-up is rate limited, so this runs once");
  const run = randomUUID().slice(0, 8);
  const email = `e2e-account-${run}@example.test`;
  const otherEmail = `e2e-other-${run}@example.test`;
  const db = createPrismaClient();
  const product = await db.product.create({
    data: { slug: `acct-${run}`, sku: `ACCT-${run}`, name: `Account lamp ${run}`, description: "Temporary", category: "TABLE", priceCents: 5000, images: ["/products/pebble-table-lamp.svg"], stockQuantity: 5, published: true },
  });
  const order = () => ({ key: randomUUID(), email, fullName: "Test Person", addressLine1: "1 Test Street", city: "Testville", region: "TS", postalCode: "00000", country: "Testland", shippingMethod: "STANDARD", items: [{ id: product.id, quantity: 1 }] });

  try {
    const otherId = await createUser(db, { email: otherEmail, password: randomUUID(), role: "NONE" });
    const guest = await placeOrder(db, { ...order(), userId: otherId }); // a userId in the input is ignored
    const theirs = await placeOrder(db, order(), otherId);
    const saved = (reference: string) => db.order.findUniqueOrThrow({ where: { reference } });
    expect((await saved(guest.reference)).userId).toBeNull();

    await page.goto("/account");
    await expect(page).toHaveURL(/\/account\/login$/);
    await page.getByRole("link", { name: "Create an account" }).click();
    await expect(page.getByRole("heading", { name: "Create account" })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await expectAccessible(page, "register");
    await page.getByLabel("Name").fill("Test Person");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(randomUUID());
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("No orders here yet.")).toBeVisible();

    // Same email on the guest order, but it only appears once its secret link is pasted.
    await page.getByLabel("Order link").fill(`http://localhost/checkout/confirmation/${theirs.token}`);
    await page.getByRole("button", { name: "Add order" }).click();
    await expect(page.getByText("We could not add that order.")).toBeVisible();
    await page.getByLabel("Order link").fill(`http://localhost/checkout/confirmation/${guest.token}`);
    await page.getByRole("button", { name: "Add order" }).click();
    await expect(page.getByRole("link", { name: new RegExp(guest.reference) })).toBeVisible();
    await expect(page.getByText(theirs.reference)).toHaveCount(0);
    await expectAccessible(page, "account");

    await page.getByRole("link", { name: new RegExp(guest.reference) }).click();
    await expect(page.getByRole("heading", { name: "Your order" })).toBeVisible();
    await expectAccessible(page, "account order");
    expect((await page.goto(`/account/orders/${(await saved(theirs.reference)).id}`))!.status()).toBe(404);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);

    // An order placed while signed in is saved to the account.
    await page.goto(`/products/${product.slug}`);
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Add to cart" }).click();
    await page.goto("/checkout");
    await expect(page.getByText("This order will be saved to your account.")).toBeVisible();
    for (const [label, value] of [["Email", email], ["Full name", "Test Person"], ["Address", "1 Test Street"], ["City", "Testville"], ["State or region", "TS"], ["Postal code", "00000"], ["Country", "Testland"]]) {
      await page.getByLabel(label, { exact: true }).fill(value);
    }
    await page.getByRole("button", { name: "Place order and pay" }).click();
    await page.waitForURL(/checkout\.stripe\.com|\/checkout\/confirmation\//, { timeout: 30_000 });
    const mine = await db.user.findUniqueOrThrow({ where: { email }, include: { orders: true } });
    expect(mine.orders).toHaveLength(2);

    await page.goto("/account");
    await page.setViewportSize({ width: 360, height: 740 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/account\/login$/);
  } finally {
    const where = { order: { email } };
    await db.inventoryMovement.deleteMany({ where: { productId: product.id } });
    await db.orderStatusEvent.deleteMany({ where });
    await db.payment.deleteMany({ where });
    await db.orderItem.deleteMany({ where });
    await db.order.deleteMany({ where: { email } });
    await db.product.delete({ where: { id: product.id } });
    await db.user.deleteMany({ where: { email: { in: [email, otherEmail] } } });
    await db.$disconnect();
  }
});

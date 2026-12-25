import { expect, test, type Frame } from "@playwright/test";
import { randomUUID } from "node:crypto";
import Stripe from "stripe";
import { expectAccessible } from "./axe.ts";
import { releaseStale } from "../../src/features/checkout/payment.ts";
import { placeOrder } from "../../src/features/checkout/service.ts";
import { createPrismaClient } from "../../src/lib/db/client.ts";

// Uses temporary products and orders, all removed afterwards.
test.describe.configure({ mode: "serial" });

const run = randomUUID().slice(0, 8);
const email = `${run}@checkout.example.test`;
let db: ReturnType<typeof createPrismaClient>;
let product: { id: string; slug: string };

const order = (quantity: number, extra = {}) => ({
  key: randomUUID(), items: [{ id: product.id, quantity }], shippingMethod: "STANDARD", email,
  fullName: "Test Person", addressLine1: "1 Test Street", city: "Testville", region: "TS", postalCode: "00000", country: "Testland", ...extra,
});
const stock = async () => (await db.product.findUniqueOrThrow({ where: { id: product.id } })).stockQuantity;

test.beforeAll(async () => {
  process.loadEnvFile(".env.local");
  db = createPrismaClient();
  product = await db.product.create({
    data: { slug: `e2e-${run}`, sku: `E2E-${run}`, name: `Test lamp ${run}`, description: "Temporary", category: "TABLE", priceCents: 5000, stockQuantity: 5, published: true, images: ["/products/ember-table-lamp.svg"] },
  });
});

test.afterAll(async () => {
  const where = { order: { email } };
  await db.inventoryMovement.deleteMany({ where: { productId: product.id } });
  await db.orderStatusEvent.deleteMany({ where });
  await db.webhookEvent.deleteMany({ where: { id: { startsWith: `evt_e2e_${run}` } } });
  await db.payment.deleteMany({ where });
  await db.orderItem.deleteMany({ where });
  await db.order.deleteMany({ where: { email } });
  await db.product.delete({ where: { id: product.id } });
  await db.$disconnect();
});

test("server ignores client prices and repeated submissions make one order", async () => {
  const input = order(1, { totalCents: 1, items: [{ id: product.id, quantity: 1, priceCents: 1 }] });
  const [first, second] = [await placeOrder(db, input), await placeOrder(db, input)];
  expect(second).toEqual(first);
  const saved = await db.order.findUniqueOrThrow({ where: { reference: first.reference } });
  expect(saved.totalCents).toBe(5900);
  expect(await stock()).toBe(4);
});

test("cannot oversell, even with concurrent checkouts", async () => {
  await expect(placeOrder(db, order(5))).rejects.toThrow(/enough stock/);
  const results = await Promise.allSettled([placeOrder(db, order(3)), placeOrder(db, order(3))]);
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  expect(await stock()).toBe(1);
});

test("customer can add to cart and place an order", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(`/products/${product.slug}`);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "Added. View cart" }).click();
  await expect(page.getByText("$59.00")).toBeVisible();
  await page.getByRole("link", { name: "Checkout" }).click();
  await page.getByLabel("Email").fill(email);
  for (const [label, value] of [["Full name", "Test Person"], ["Address", "1 Test Street"], ["City", "Testville"], ["State or region", "TS"], ["Postal code", "00000"], ["Country", "Testland"]]) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
  await page.getByLabel(/Express/).check();
  await expect(page.getByText("$74.00")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Place order and pay" }).click();

  // Stripe's hosted test page.
  await page.waitForURL(/checkout\.stripe\.com/, { timeout: 30_000 });
  test.skip(page.viewportSize()!.width < 500, "card payment runs once, on desktop");
  // Stripe renders the payment form inside its own frame.
  let form: Frame | undefined;
  await expect
    .poll(async () => {
      for (const frame of page.frames()) {
        if (await frame.getByText("Card", { exact: true }).count().catch(() => 0)) form = frame;
      }
      return Boolean(form);
    }, { timeout: 30_000 })
    .toBe(true);
  await form!.getByText("Card", { exact: true }).click();
  await form!.locator("#payment-numberInput").fill("4242424242424242");
  await form!.locator("#payment-expiryInput").fill("12/34");
  await form!.locator("#payment-cvcInput").fill("123");
  await form!.locator("#payment-nameInput").fill("Test Person");
  await form!.locator("#payment-countryInput").selectOption("US");
  await form!.getByPlaceholder("ZIP").fill("10001"); // drawn shortly after the country is chosen
  const link = form!.locator("#payment-linkOptInInput");
  if (await link.isChecked().catch(() => false)) await link.uncheck({ force: true });
  // Stripe sometimes ignores a click even with the form complete, so click until it redirects.
  await expect(async () => {
    await form!.getByTestId("payment-form-submit-button").click({ timeout: 2_000 }).catch(() => {});
    await page.waitForURL(/\/checkout\/confirmation\//, { timeout: 15_000 });
  }).toPass({ timeout: 60_000 });
  await expect(page.getByText("Payment received.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your order" })).toBeVisible();
  await expect(page.getByText("$74.00")).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart (0)" })).toBeVisible();
  expect(await stock()).toBe(0);
  expect((await db.order.findFirstOrThrow({ where: { email, shippingMethod: "EXPRESS" } })).paymentStatus).toBe("PAID");
});

test("a wrong confirmation link shows nothing", async ({ page }) => {
  const response = await page.goto("/checkout/confirmation/not-a-real-token");
  expect(response!.status()).toBe(404);
});

test("webhook rejects bad signatures and applies each event once", async ({ request }) => {
  await db.product.update({ where: { id: product.id }, data: { stockQuantity: 2 } });
  const placed = await placeOrder(db, order(2));
  const saved = await db.order.findUniqueOrThrow({ where: { reference: placed.reference } });
  expect(await stock()).toBe(0);

  const payload = JSON.stringify({
    id: `evt_e2e_${run}_expired`, object: "event", type: "checkout.session.expired",
    data: { object: { id: "cs_test_fake", object: "checkout.session", status: "expired", client_reference_id: saved.id } },
  });
  const send = (signature: string) =>
    request.post("/api/webhooks/stripe", { data: payload, headers: { "content-type": "application/json", "stripe-signature": signature } });

  expect((await send("t=1,v1=bad")).status()).toBe(400);
  expect(await stock()).toBe(0);

  const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_e2e_only" });
  expect((await send(signature)).status()).toBe(200);
  expect((await send(signature)).status()).toBe(200);
  expect(await stock()).toBe(2);
  expect((await db.order.findUniqueOrThrow({ where: { id: saved.id } })).paymentStatus).toBe("FAILED");
});

test("the order link tracks delivery without personal details, until it expires", async ({ page }) => {
  await db.product.update({ where: { id: product.id }, data: { stockQuantity: 1 } });
  const placed = await placeOrder(db, order(1));
  const where = { reference: placed.reference };
  await db.order.update({
    where,
    data: {
      paymentStatus: "PAID",
      fulfillmentStatus: "SHIPPED",
      shipment: { create: { carrier: "Demo Post", trackingNumber: `TRACK-${run}` } },
      events: { create: { status: "SHIPPED", note: "internal owner note" } },
    },
  });
  try {
    await page.goto(`/checkout/confirmation/${placed.token}`);
    await expect(page.locator('[aria-current="step"]')).toContainText("Shipped");
    await expect(page.getByText(`TRACK-${run}`)).toBeVisible();
    await expectAccessible(page, "order page");
    for (const hidden of [email, "1 Test Street", "internal owner note"]) await expect(page.getByText(hidden)).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await db.order.update({ where, data: { trackingExpiresAt: new Date(Date.now() - 1000) } });
    expect((await page.reload())!.status()).toBe(404);
  } finally {
    await db.shipment.deleteMany({ where: { order: { email } } });
  }
});

test("a signed payment webhook marks the order paid once, and only for the right amount", async ({ request }) => {
  await db.product.update({ where: { id: product.id }, data: { stockQuantity: 1 } });
  const placed = await placeOrder(db, order(1));
  const saved = await db.order.findUniqueOrThrow({ where: { reference: placed.reference } });
  const current = () => db.order.findUniqueOrThrow({ where: { id: saved.id } });
  const send = async (id: string, amount: number) => {
    const payload = JSON.stringify({
      id: `evt_e2e_${run}_${id}`, object: "event", type: "checkout.session.completed",
      data: { object: { id: `cs_test_${run}`, object: "checkout.session", status: "complete", payment_status: "paid", currency: "usd", amount_total: amount, payment_intent: `pi_test_${run}`, client_reference_id: saved.id } },
    });
    const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_e2e_only" });
    return (await request.post("/api/webhooks/stripe", { data: payload, headers: { "content-type": "application/json", "stripe-signature": signature } })).status();
  };

  expect(await send("short", saved.totalCents - 1)).toBe(200);
  expect((await current()).paymentStatus).toBe("PENDING");
  expect(await send("paid", saved.totalCents)).toBe(200);
  expect(await send("paid", saved.totalCents)).toBe(200);
  expect((await current()).paymentStatus).toBe("PAID");
  expect(await stock()).toBe(0);
});

test("an abandoned unpaid order gives its stock back", async () => {
  await db.product.update({ where: { id: product.id }, data: { stockQuantity: 1 } });
  const { reference } = await placeOrder(db, order(1));
  await releaseStale(db);
  expect(await stock()).toBe(0); // too recent to touch
  await db.order.update({ where: { reference }, data: { createdAt: new Date(Date.now() - 10 * 60_000) } });
  await releaseStale(db);
  expect(await stock()).toBe(1);
  expect((await db.order.findUniqueOrThrow({ where: { reference } })).paymentStatus).toBe("FAILED");
});

test("responses carry security headers and profile updates are off", async ({ request, baseURL }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
  expect((await request.get("/checkout/confirmation/anything")).headers()["referrer-policy"]).toBe("no-referrer");
  const update = await request.post("/api/auth/update-user", { headers: { origin: baseURL! }, data: { name: "x" } });
  expect(update.status()).toBe(404);
});

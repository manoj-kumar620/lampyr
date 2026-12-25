import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { expectAccessible } from "./axe.ts";
import { adjustStock, advanceOrder, cancelOrder, deleteProduct, salesReport } from "../../src/features/admin/service.ts";
import { placeOrder } from "../../src/features/checkout/service.ts";
import { createPrismaClient } from "../../src/lib/db/client.ts";
import { stripe } from "../../src/lib/payments/stripe.ts";

// Uses temporary products and orders, all removed afterwards.
test.describe.configure({ mode: "serial" });
test.skip(({ viewport }) => viewport!.width < 500, "runs once, on desktop");

const run = randomUUID().slice(0, 8);
const email = `${run}@admin.example.test`;
let db: ReturnType<typeof createPrismaClient>;
let ownerId: string;
let productId: string;

test.beforeAll(async () => {
  process.loadEnvFile(".env.local");
  db = createPrismaClient();
  ownerId = (await db.user.findUniqueOrThrow({ where: { email: process.env.E2E_OWNER_EMAIL! } })).id;
  productId = (await db.product.create({
    data: { slug: `e2e-admin-${run}`, sku: `E2EA-${run}`, name: `Admin test ${run}`, description: "Temporary", category: "WALL", priceCents: 5000, stockQuantity: 5, images: ["/products/wren-wall-light.svg"], published: true },
  })).id;
});

test.afterAll(async () => {
  const where = { order: { email } };
  const products = { product: { slug: { contains: run } } };
  await db.inventoryMovement.deleteMany({ where: products });
  await db.shipment.deleteMany({ where });
  await db.orderStatusEvent.deleteMany({ where });
  await db.payment.deleteMany({ where });
  await db.orderItem.deleteMany({ where });
  await db.order.deleteMany({ where: { email } });
  await db.product.deleteMany({ where: { slug: { contains: run } } });
  await db.$disconnect();
});

const stock = async () => (await db.product.findUniqueOrThrow({ where: { id: productId } })).stockQuantity;

async function newOrder() {
  const placed = await placeOrder(db, {
    key: randomUUID(), items: [{ id: productId, quantity: 1 }], shippingMethod: "STANDARD", email,
    fullName: "Test Person", addressLine1: "1 Test Street", city: "Testville", region: "TS", postalCode: "00000", country: "Testland",
  });
  return db.order.findUniqueOrThrow({ where: { reference: placed.reference } });
}

// A real Stripe test-mode payment, so the refund is real too.
async function pay(orderId: string, amount: number) {
  const intent = await stripe().paymentIntents.create({
    amount, currency: "usd", payment_method: "pm_card_visa", confirm: true, description: "Lampyr test",
    automatic_payment_methods: { enabled: true, allow_redirects: "never" },
  });
  expect(intent.status).toBe("succeeded");
  await db.order.update({ where: { id: orderId }, data: { paymentStatus: "PAID" } });
  await db.payment.updateMany({ where: { orderId }, data: { status: "PAID", paymentIntentId: intent.id } });
  return intent.id;
}

test("stock changes are recorded and cannot go negative", async () => {
  await adjustStock(db, productId, ownerId, { delta: "2", reason: "RESTOCK" });
  await expect(adjustStock(db, productId, ownerId, { delta: "-8", reason: "ADJUSTMENT" })).rejects.toThrow(/below zero/);
  expect(await stock()).toBe(7);
  expect(await db.inventoryMovement.count({ where: { productId, actorId: ownerId } })).toBe(1);
});

test("status moves one step at a time, only for paid orders", async () => {
  const order = await newOrder();
  await expect(advanceOrder(db, order.id, ownerId, "UNFULFILLED", {})).rejects.toThrow(/changed/);
  await db.order.update({ where: { id: order.id }, data: { paymentStatus: "PAID" } });
  await advanceOrder(db, order.id, ownerId, "UNFULFILLED", {});
  await expect(advanceOrder(db, order.id, ownerId, "UNFULFILLED", {})).rejects.toThrow(/changed/);
  await expect(advanceOrder(db, order.id, ownerId, "PROCESSING", {})).rejects.toThrow();
  await advanceOrder(db, order.id, ownerId, "PROCESSING", { carrier: "Demo Post", trackingNumber: "T1" });
  await expect(cancelOrder(db, order.id, ownerId)).rejects.toThrow(/no longer/);
  await advanceOrder(db, order.id, ownerId, "SHIPPED", {});
  await advanceOrder(db, order.id, ownerId, "OUT_FOR_DELIVERY", {});
  const done = await db.order.findUniqueOrThrow({ where: { id: order.id }, include: { shipment: true } });
  expect(done.shipment?.deliveredAt).toBeTruthy();
  expect(Math.round((done.trackingExpiresAt!.getTime() - Date.now()) / 86_400_000)).toBe(90);
  await expect(deleteProduct(db, productId)).rejects.toThrow(/has orders/);
});

test("cancelling refunds in Stripe and returns stock once", async () => {
  const before = await stock();
  const order = await newOrder();
  const intent = await pay(order.id, order.totalCents);
  await cancelOrder(db, order.id, ownerId);
  await expect(cancelOrder(db, order.id, ownerId)).rejects.toThrow(/no longer/);
  expect(await stock()).toBe(before);
  expect((await stripe().refunds.list({ payment_intent: intent })).data.map((r) => r.amount)).toEqual([order.totalCents]);
  expect((await db.order.findUniqueOrThrow({ where: { id: order.id } })).paymentStatus).toBe("REFUNDED");
});

test("sales totals match the paid orders in the range", async () => {
  // Dated in the past so other tests and real orders do not affect the numbers.
  const [a, b] = [await newOrder(), await newOrder()];
  await db.order.update({ where: { id: a.id }, data: { createdAt: new Date("2001-03-01T10:00:00Z"), paymentStatus: "PAID" } });
  await db.order.update({ where: { id: b.id }, data: { createdAt: new Date("2001-03-02T23:00:00Z") } });
  const report = await salesReport(db, new Date("2001-03-01"), new Date("2001-03-02"));
  expect(report).toMatchObject({ orders: 2, paidOrders: 1, salesCents: a.totalCents });
});

test("owner manages a product and an order in the dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill(process.env.E2E_OWNER_EMAIL!);
  await page.getByLabel("Password").fill(process.env.E2E_OWNER_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/admin");

  await page.goto("/admin/products/new");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Name").fill(`Made ${run}`);
  await page.getByLabel("Slug (web address)").fill(`made-${run}`);
  await page.getByLabel("SKU").fill(`MADE-${run}`);
  await page.getByLabel("Price (USD)").fill("12.50");
  await page.getByLabel("Description").fill("Temporary");
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page.getByRole("heading", { name: `Made ${run}` })).toBeVisible();
  // Unpublished products are hidden from the shop.
  expect((await page.request.get(`/products/made-${run}`)).status()).toBe(404);
  await page.getByLabel(/^Published/).check();
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  expect((await page.request.get(`/products/made-${run}`)).status()).toBe(200);
  await page.getByLabel(/cannot be undone/).check();
  await page.getByRole("button", { name: "Delete product" }).click();
  await page.waitForURL("**/admin/products");
  expect(await db.product.count({ where: { slug: `made-${run}` } })).toBe(0);

  const order = await newOrder();
  await db.order.update({ where: { id: order.id }, data: { paymentStatus: "PAID" } });
  await page.goto(`/admin/orders/${order.id}`);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Mark as processing" }).click();
  await page.getByLabel("Carrier").fill("Demo Post");
  await page.getByLabel("Tracking number").fill(`UI-${run}`);
  await page.getByRole("button", { name: "Mark as shipped" }).click();
  await expect(page.getByText("Delivery SHIPPED")).toBeVisible();

  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/admin", "/admin/orders", "/admin/products", "/admin/products/new", `/admin/products/${productId}`, `/admin/orders/${order.id}`]) {
    await page.goto(path);
    await expectAccessible(page, path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), path).toBe(true);
  }
});

test("signed-out visitors cannot open dashboard pages", async ({ page }) => {
  for (const path of ["/admin/orders", "/admin/products", `/admin/products/${productId}`]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
});

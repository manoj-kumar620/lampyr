"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { currentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { paymentUrl, releaseStale } from "./payment";
import type { ShippingMethod } from "./pricing";
import { allow } from "./rate-limit";
import { CheckoutError, placeOrder, quoteCart } from "./service";

export async function quoteAction(items: unknown, method: ShippingMethod) {
  return quoteCart(prisma, items, method === "EXPRESS" ? "EXPRESS" : "STANDARD");
}

export async function placeOrderAction(input: unknown) {
  // Each order holds stock, so limit how fast one visitor can create them.
  // The address comes from the hosting proxy; see docs/RELEASE_CHECKLIST.md.
  const visitor = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allow(visitor, 10, 10 * 60_000)) return { ok: false as const, error: "Too many orders. Please wait a few minutes." };
  try {
    await releaseStale(prisma);
    const order = await placeOrder(prisma, input, (await currentUser())?.id);
    // If Stripe is unreachable the order page still offers "Pay now".
    const payUrl = await paymentUrl(prisma, order.token).catch((error) => {
      console.error("Payment start failed:", error instanceof Error ? error.name : "unknown");
      return null;
    });
    return { ok: true as const, ...order, payUrl };
  } catch (error) {
    if (error instanceof CheckoutError) return { ok: false as const, error: error.message };
    if (error instanceof z.ZodError) return { ok: false as const, error: error.issues[0].message };
    console.error("Order creation failed:", error instanceof Error ? error.name : "unknown");
    return { ok: false as const, error: "We could not place your order. Please try again." };
  }
}

export async function payAction(token: string) {
  let url;
  try {
    url = await paymentUrl(prisma, token);
  } catch (error) {
    console.error("Payment start failed:", error instanceof Error ? error.name : "unknown");
    url = `/checkout/confirmation/${encodeURIComponent(token)}?error=1`;
  }
  redirect(url);
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/require-owner";
import { prisma } from "@/lib/db/prisma";
import * as service from "./service";

export type Result = { error?: string; message?: string };

// Every action goes through here: authorization first, then a safe error message.
async function asOwner(work: (ownerId: string) => Promise<unknown>): Promise<Result> {
  const owner = await requireOwner();
  try {
    await work(owner.id);
  } catch (error) {
    if (error instanceof service.AdminError) return { error: error.message };
    if (error instanceof z.ZodError) return { error: error.issues[0].message };
    console.error("Owner action failed:", error instanceof Error ? error.name : "unknown");
    return { error: "That did not work. Please try again." };
  } finally {
    revalidatePath("/admin", "layout");
  }
  return { message: "Saved." };
}

const fields = (form: FormData) => Object.fromEntries(form);

export async function saveProductAction(id: string | null, form: FormData) {
  let created = "";
  const result = await asOwner(async () => {
    const saved = await service.saveProduct(prisma, id, { ...fields(form), published: form.has("published") });
    if (!id) created = saved;
  });
  if (created) redirect(`/admin/products/${created}`);
  return result;
}

export async function deleteProductAction(id: string) {
  const result = await asOwner(() => service.deleteProduct(prisma, id));
  if (!result.error) redirect("/admin/products");
  return result;
}

export async function adjustStockAction(id: string, form: FormData) {
  return asOwner((owner) => service.adjustStock(prisma, id, owner, fields(form)));
}

export async function advanceOrderAction(id: string, from: string, form: FormData) {
  return asOwner((owner) => service.advanceOrder(prisma, id, owner, from, fields(form)));
}

export async function updateShipmentAction(id: string, form: FormData) {
  return asOwner(() => service.updateShipment(prisma, id, fields(form)));
}

export async function cancelOrderAction(id: string) {
  return asOwner((owner) => service.cancelOrder(prisma, id, owner));
}

"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { claimOrder } from "./service";

export async function addOrderAction(_: string, form: FormData) {
  const user = await requireUser();
  const added = await claimOrder(prisma, user.id, String(form.get("link") ?? ""));
  if (added) revalidatePath("/account");
  return added ? "Order added." : "We could not add that order. Check the link and try again.";
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/account/login");
}

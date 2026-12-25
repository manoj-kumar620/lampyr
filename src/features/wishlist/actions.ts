"use server";

import { z } from "zod";
import { prisma } from "@/lib/db/prisma";

export async function wishlistProducts(input: unknown) {
  const ids = z.array(z.string().max(64)).max(50).parse(input);
  return prisma.product.findMany({ where: { id: { in: ids }, published: true } });
}

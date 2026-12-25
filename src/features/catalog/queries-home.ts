import { prisma } from "@/lib/db/prisma";

export async function homeProducts() {
  const all = await prisma.product.findMany({
    where: { published: true },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    include: { orderItems: { where: { order: { paymentStatus: "PAID" } }, select: { quantity: true } } },
  });
  const sold = (p: (typeof all)[number]) => p.orderItems.reduce((sum, i) => sum + i.quantity, 0);
  const discounted = all.filter((p) => (p.compareAtPriceCents ?? 0) > p.priceCents);
  return {
    trending: [...discounted, ...all.filter((p) => !discounted.includes(p))].slice(0, 4),
    arrivals: all.slice(0, 3),
    // Ranked by paid sales, newest first where sales tie.
    best: [...all].sort((a, b) => sold(b) - sold(a)).slice(0, 4),
  };
}

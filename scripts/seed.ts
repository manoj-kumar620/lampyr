// Adds any missing demo lamps. Existing products are never changed. Run: npm run seed
import { lamps } from "../src/features/catalog/lamps.ts";
import { createPrismaClient } from "../src/lib/db/client.ts";

process.loadEnvFile(".env.local");
const prisma = createPrismaClient();

try {
  for (const [index, { stock, ...lamp }] of lamps.entries()) {
    await prisma.product.upsert({
      where: { slug: lamp.slug },
      update: {},
      create: {
        ...lamp,
        sku: `LMP-${String(index + 1).padStart(3, "0")}`,
        images: [`/products/${lamp.slug}.svg`],
        published: true,
        stockQuantity: stock,
        ...(stock > 0 && { movements: { create: { delta: stock, reason: "RESTOCK" } } }),
      },
    });
  }
  console.log(`Products in database: ${await prisma.product.count()}`);
} finally {
  await prisma.$disconnect();
}

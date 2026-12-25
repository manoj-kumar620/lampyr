import { createPrismaClient } from "./client.ts";

// Reuse one client across dev hot reloads.
const globalForPrisma = globalThis as unknown as { prisma?: ReturnType<typeof createPrismaClient> };

export const prisma = (globalForPrisma.prisma ??= createPrismaClient());

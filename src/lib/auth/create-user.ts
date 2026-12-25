import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";
import type { createPrismaClient } from "../db/client.ts";

export const MIN_PASSWORD_LENGTH = 12;

// Sign-up only ever creates non-owners, so the owner is written directly. Server-side scripts and tests only.
export async function createUser(
  prisma: ReturnType<typeof createPrismaClient>,
  { email, password, role }: { email: string; password: string; role: "OWNER" | "NONE" },
) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  const id = randomUUID();
  await prisma.user.create({
    data: {
      id,
      name: role === "OWNER" ? "Store owner" : "User",
      email: email.trim().toLowerCase(),
      role,
      accounts: {
        create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(password) },
      },
    },
  });
  return id;
}

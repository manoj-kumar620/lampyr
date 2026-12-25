import { randomUUID } from "node:crypto";
import { createUser } from "../../src/lib/auth/create-user.ts";
import { createPrismaClient } from "../../src/lib/db/client.ts";

// Creates temporary accounts in the configured database and removes them afterwards.
export default async function globalSetup() {
  process.loadEnvFile(".env.local");
  const prisma = createPrismaClient();
  const ids: string[] = [];

  async function add(role: "OWNER" | "NONE") {
    const email = `e2e-${randomUUID()}@example.test`;
    const password = randomUUID();
    ids.push(await createUser(prisma, { email, password, role }));
    process.env[`E2E_${role}_EMAIL`] = email;
    process.env[`E2E_${role}_PASSWORD`] = password;
  }

  const cleanUp = async () => {
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    await prisma.$disconnect();
  };

  try {
    await add("OWNER");
    await add("NONE");
  } catch (error) {
    await cleanUp();
    throw error;
  }
  return cleanUp;
}

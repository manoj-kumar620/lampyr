// Run yourself in a terminal: npm run create-owner
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { createUser } from "../src/lib/auth/create-user.ts";
import { createPrismaClient } from "../src/lib/db/client.ts";

process.loadEnvFile(".env.local");

let muted = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });

const email = await rl.question("Owner email: ");
process.stdout.write("Password (12+ characters, hidden): ");
muted = true;
const password = await rl.question("");
rl.close();
process.stdout.write("\n");

const prisma = createPrismaClient();
try {
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) throw new Error("That is not an email address.");
  if (await prisma.user.findFirst({ where: { role: "OWNER" } })) throw new Error("An owner account already exists.");
  await createUser(prisma, { email, password, role: "OWNER" });
  console.log("Owner account created.");
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

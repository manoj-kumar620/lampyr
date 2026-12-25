import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "../db/prisma.ts";
import { MIN_PASSWORD_LENGTH } from "./create-user.ts";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, minPasswordLength: MIN_PASSWORD_LENGTH },
  user: {
    // input: false means a request can never set its own role.
    additionalFields: { role: { type: "string", defaultValue: "NONE", input: false } },
  },
  // Anyone can sign up, so keep what they can store small. Role stays NONE (see above).
  databaseHooks: { user: { create: { before: async (user) => ({ data: { ...user, name: user.name.slice(0, 80), image: null } }) } } },
  // Unused by the app, and it would accept names and images of any size.
  disabledPaths: ["/update-user"],
  plugins: [nextCookies()],
});

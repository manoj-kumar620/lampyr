import { defineConfig } from "prisma/config";

// Prisma does not load .env.local on its own (Next.js does).
try {
  process.loadEnvFile(".env.local");
} catch {
  // No file yet: validate and migrate diff work without a database.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrations need a direct connection; Neon pooled hosts contain "-pooler".
  datasource: { url: process.env.DATABASE_URL?.replace("-pooler.", ".") ?? "" },
});

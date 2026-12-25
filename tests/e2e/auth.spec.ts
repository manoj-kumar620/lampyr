import { expect, test, type Page } from "@playwright/test";
import { createPrismaClient } from "../../src/lib/db/client.ts";

try {
  process.loadEnvFile(".env.local");
} catch {
  // CI provides the variables directly.
}

async function signIn(page: Page, role: "OWNER" | "NONE") {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill(process.env[`E2E_${role}_EMAIL`]!);
  await page.getByLabel("Password").fill(process.env[`E2E_${role}_PASSWORD`]!);
  await page.getByRole("button", { name: "Sign in" }).click();
  if (role === "OWNER") await page.waitForURL("**/admin");
}

test("signed-out visitors are sent to sign in", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login$/);
});

// Sign-in is rate limited, so the signing-in tests run once, on desktop.
test.describe("signed in", () => {
  test.skip(({ viewport }) => viewport!.width < 500, "desktop only");

  test("owner sees the dashboard and can sign out", async ({ page }) => {
    await signIn(page, "OWNER");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("a signed-in non-owner is refused", async ({ page }) => {
    await signIn(page, "NONE");
    await expect(page.getByText("This is not an owner account.")).toBeVisible();
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);
    await page.getByRole("link", { name: "Customer sign in" }).click();
    await expect(page).toHaveURL(/\/account\/login$/);
  });

  test("sign-up cannot grant owner rights", async ({ request, baseURL }) => {
    const email = `e2e-signup-${Date.now()}@example.test`;
    const response = await request.post("/api/auth/sign-up/email", {
      headers: { origin: baseURL! },
      data: { email, password: "not-a-real-password", name: "x", role: "OWNER" },
    });
    const db = createPrismaClient();
    try {
      const user = await db.user.findUnique({ where: { email } });
      expect(response.ok() ? user?.role : user).toBe(response.ok() ? "NONE" : null);
    } finally {
      await db.user.deleteMany({ where: { email } });
      await db.$disconnect();
    }
  });
});

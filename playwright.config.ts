import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3100";
const desktop = devices["Desktop Chrome"];
const mobile = { ...desktop, viewport: { width: 360, height: 740 } };

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  globalSetup: "./tests/e2e/global-setup.ts",
  use: { baseURL, screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", testIgnore: /checkout|admin/, use: desktop },
    { name: "mobile", testIgnore: /checkout|admin/, use: mobile },
    // These add temporary products, so it runs after the tests that count the catalog.
    { name: "checkout-desktop", testMatch: /checkout|admin/, dependencies: ["desktop", "mobile"], use: desktop },
    { name: "checkout-mobile", testMatch: /checkout|admin/, dependencies: ["desktop", "mobile"], use: mobile },
  ],
  // Runs against the production build: `npm run build` first.
  webServer: { command: "npm run start -- -p 3100", url: baseURL, reuseExistingServer: false, // A known webhook secret lets tests sign events; it overrides .env.local for this server only.
    env: { BETTER_AUTH_URL: baseURL, STRIPE_WEBHOOK_SECRET: "whsec_e2e_only" } },
});

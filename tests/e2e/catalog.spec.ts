import { expect, test, type Page } from "@playwright/test";
import { lamps } from "../../src/features/catalog/lamps.ts";

const noHorizontalScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const cards = (page: Page) => page.locator('main li a[href^="/products/"]');

test("home shows featured lamps and fits the screen", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Trending now" }).locator('li a[href^="/products/"]')).toHaveCount(4);
  expect(await noHorizontalScroll(page)).toBe(true);
});

test("all 12 lamps are listed and each has a detail page", async ({ page }) => {
  const hrefs: string[] = [];
  for (const n of [1, 2]) {
    await page.goto(`/products?page=${n}`);
    await expect(cards(page).first()).toBeVisible();
    hrefs.push(...(await cards(page).evaluateAll((links) => links.map((a) => a.getAttribute("href")!))));
  }
  expect(hrefs.sort()).toEqual(lamps.map((l) => `/products/${l.slug}`).sort());
  for (const lamp of lamps) {
    await page.goto(`/products/${lamp.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: lamp.name })).toBeVisible();
  }
  expect(await noHorizontalScroll(page)).toBe(true);
});

test("search, category filter and sorting work", async ({ page }) => {
  await page.goto("/products");
  await page.getByLabel("Search", { exact: true }).fill("heron");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(cards(page)).toHaveCount(1);

  await page.goto("/products?category=WALL&sort=price-asc");
  await expect(cards(page).locator("span.font-medium")).toHaveText(["Lantern", "Crescent", "Wren"]);

  await page.goto("/products?q=nothing-matches");
  await expect(page.getByText("No lamps match.")).toBeVisible();
});

test("unknown product is a 404", async ({ page }) => {
  const response = await page.goto("/products/does-not-exist");
  expect(response!.status()).toBe(404);
});

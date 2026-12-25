import { expect, test } from "@playwright/test";
import { expectAccessible } from "./axe.ts";

const product = "/products/ember-table-lamp";

test("public pages have no detectable accessibility problems", async ({ page }) => {
  for (const path of ["/", "/products", "/products?q=nothing-matches", product, "/login", "/wishlist", "/about", "/contact", "/faq", "/shipping", "/privacy", "/track"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await expectAccessible(page, path);
  }
});

test("cart and checkout are accessible and have their own titles", async ({ page }) => {
  await page.goto(product);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Add to cart" }).click();
  for (const [path, title, ready] of [["/cart", "Your cart | Lampyr", "Quantity of Ember"], ["/checkout", "Checkout | Lampyr", "Email"]]) {
    await page.goto(path);
    await expect(page.getByLabel(ready)).toBeVisible();
    await expect(page).toHaveTitle(title);
    await expectAccessible(page, path);
  }
});

test("a keyboard user can skip the menu and add to cart", async ({ page }) => {
  await page.goto(product);
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await expect(skip).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  const add = page.getByRole("button", { name: "Add to cart" });
  for (let i = 0; i < 14 && !(await add.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(add).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Cart (1)" })).toBeVisible();
});

test("reduced motion turns animation off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/products");
  const image = page.locator("main li img").first();
  await image.hover();
  await expect(image).toHaveCSS("transition-duration", "0s");
  await expect(image).toHaveCSS("scale", "none");
});

test("wishlist keeps a saved lamp, and the menu works on small screens", async ({ page, viewport }) => {
  await page.goto(product);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Save Ember to wishlist" }).first().click();
  await page.goto("/wishlist");
  await expect(page.locator('main li a[href="/products/ember-table-lamp"]')).toBeVisible();
  if (viewport!.width < 500) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Menu" }).getByRole("link", { name: "About us" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole("navigation", { name: "Menu" })).toBeHidden();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("reviews scroller and shop pagination work", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const previous = page.getByRole("button", { name: "Previous reviews" });
  await expect(previous).toBeDisabled();
  await page.getByRole("button", { name: "Next reviews" }).click();
  await expect(previous).toBeEnabled();

  await page.goto("/products");
  await page.getByRole("link", { name: "Page 2" }).click();
  await expect(page.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
});

import { expect, test } from "vitest";
import { lamps } from "@/features/catalog/lamps";
import { availability, formatPrice, parseCatalogParams } from "@/features/catalog/params";

test("catalog has 12 uniquely named lamps", () => {
  expect(new Set(lamps.map((l) => l.slug)).size).toBe(12);
});

test("bad query values fall back to defaults", () => {
  expect(parseCatalogParams({ q: ["a", "b"], category: "SOFA", sort: "x", page: "-2" })).toEqual({ q: "", category: undefined, sort: "newest", page: 1 });
});

test("formats USD and stock states", () => {
  expect(formatPrice(12999)).toBe("$129.99");
  expect([availability(0, 3), availability(3, 3), availability(4, 3)]).toEqual(["Out of stock", "Only 3 left", "In stock"]);
});

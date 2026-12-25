import { expect, test } from "vitest";
import { canCancel, nextStatus, toCents } from "@/features/admin/rules";

test("money is parsed without floating point", () => {
  expect([toCents("129.9"), toCents("19.99"), toCents("5")]).toEqual([12990, 1999, 500]);
  for (const bad of ["", "-1", "1.999", "abc", "1,000"]) expect(toCents(bad)).toBeNaN();
});

test("orders only move forward and cannot be cancelled once shipped", () => {
  expect(nextStatus.UNFULFILLED).toBe("PROCESSING");
  expect(nextStatus.DELIVERED).toBeNull();
  expect(canCancel("PAID", "PROCESSING")).toBe(true);
  expect(canCancel("PAID", "SHIPPED")).toBe(false);
  expect(canCancel("REFUNDED", "CANCELLED")).toBe(false);
});

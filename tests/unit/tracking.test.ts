import { expect, test } from "vitest";
import { currentStep } from "@/features/tracking/progress";

test("progress follows payment and fulfillment status", () => {
  expect(currentStep("PENDING", "UNFULFILLED")).toBe(-1);
  expect(currentStep("PAID", "UNFULFILLED")).toBe(0);
  expect(currentStep("PAID", "SHIPPED")).toBe(2);
  expect(currentStep("PAID", "DELIVERED")).toBe(4);
  expect(currentStep("PAID", "CANCELLED")).toBe(-1);
});

import { expect, test } from "vitest";
import { allow } from "./rate-limit";

test("blocks after the limit and recovers after the window", () => {
  expect([0, 1, 2].map((at) => allow("a", 2, 100, at))).toEqual([true, true, false]);
  expect(allow("b", 2, 100, 3)).toBe(true);
  expect(allow("a", 2, 100, 200)).toBe(true);
});

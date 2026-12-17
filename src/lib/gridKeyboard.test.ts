import { describe, expect, it } from "vitest";

import { findGridIndexForKey } from "./gridKeyboard";

// Two rows of four, as the résumé's practice topics:
//   0 1 2 3
//   4 5 6 7
describe("findGridIndexForKey", () => {
  it.each([
    ["ArrowRight", 2, 3],
    ["ArrowRight", 3, 4],
    ["ArrowRight", 7, 0],
    ["ArrowLeft", 4, 3],
    ["ArrowLeft", 0, 7],
    ["ArrowDown", 1, 5],
    ["ArrowDown", 5, 1],
    ["ArrowUp", 6, 2],
    ["ArrowUp", 2, 6],
    ["Home", 6, 0],
    ["End", 1, 7],
  ])("moves %s from %i to %i in two rows of four", (key, from, to) => {
    expect(findGridIndexForKey(key, from, 8, 4)).toBe(to);
  });

  it("moves by row in two columns, as when enlarged text needs them", () => {
    expect(findGridIndexForKey("ArrowDown", 1, 8, 2)).toBe(3);
    expect(findGridIndexForKey("ArrowDown", 7, 8, 2)).toBe(1);
    expect(findGridIndexForKey("ArrowUp", 0, 8, 2)).toBe(6);
  });

  it("wraps Up to the nearest button in the column when the last row is short", () => {
    // 0 1 2 3 / 4 5: the last row has no fourth column, so Up from 3 stays in the first row.
    expect(findGridIndexForKey("ArrowUp", 3, 6, 4)).toBe(3);
    expect(findGridIndexForKey("ArrowUp", 1, 6, 4)).toBe(5);
    expect(findGridIndexForKey("ArrowDown", 3, 6, 4)).toBe(3);
  });

  it("ignores every other key", () => {
    expect(findGridIndexForKey("Enter", 2, 8, 4)).toBeUndefined();
    expect(findGridIndexForKey("a", 2, 8, 4)).toBeUndefined();
  });
});

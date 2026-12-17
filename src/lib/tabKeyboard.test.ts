import { describe, expect, it } from "vitest";

import { findTabIndexForKey } from "./tabKeyboard";

describe("findTabIndexForKey", () => {
  it.each([
    ["ArrowRight", 0, 1],
    ["ArrowRight", 2, 0],
    ["ArrowLeft", 0, 2],
    ["ArrowLeft", 2, 1],
    ["Home", 2, 0],
    ["End", 0, 2],
  ])("moves %s from %i to %i in a horizontal list of three", (key, from, to) => {
    expect(findTabIndexForKey(key, from, 3, "horizontal")).toBe(to);
  });

  it.each([
    ["ArrowDown", 0, 1],
    ["ArrowDown", 2, 0],
    ["ArrowUp", 0, 2],
    ["ArrowUp", 1, 0],
  ])("moves %s from %i to %i in a vertical list of three", (key, from, to) => {
    expect(findTabIndexForKey(key, from, 3, "vertical")).toBe(to);
  });

  it("ignores the other direction's arrows and unrelated keys", () => {
    expect(findTabIndexForKey("ArrowDown", 0, 3, "horizontal")).toBeUndefined();
    expect(findTabIndexForKey("ArrowRight", 0, 3, "vertical")).toBeUndefined();
    expect(findTabIndexForKey("a", 0, 3, "vertical")).toBeUndefined();
  });
});

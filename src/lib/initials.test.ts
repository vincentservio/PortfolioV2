import { describe, expect, it } from "vitest";

import { getInitials } from "./initials";

describe("getInitials", () => {
  it.each([
    ["Ada Lovelace", "AL"],
    ["Grace Brewster Murray Hopper", "GH"],
    ["prince", "P"],
    ["  Your   Name  ", "YN"],
    ["Émile Zola", "ÉZ"],
    ["Jane Doe (she/her)", "JD"],
    ["Alex Example (Test Fixture)", "AE"],
    ["Ada — Lovelace", "AL"],
    ["", ""],
  ])("getInitials(%j) is %j", (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});

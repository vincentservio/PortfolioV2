import { describe, expect, it } from "vitest";

import { extractSectionHeadings, slugifyHeading } from "./headings";

describe("slugifyHeading", () => {
  it.each([
    ["Testing strategy", "testing-strategy"],
    ["Engineering trade-offs", "engineering-trade-offs"],
    ["  Results (2026)!  ", "results-2026"],
  ])("turns %j into the anchor %j", (text, id) => {
    expect(slugifyHeading(text)).toBe(id);
  });
});

describe("extractSectionHeadings", () => {
  it("returns the level-2 headings in order, ignoring other levels", () => {
    const markdown = ["## Problem", "Text", "### Detail", "## Testing strategy ##"].join("\n");

    expect(extractSectionHeadings(markdown)).toEqual([
      { id: "problem", text: "Problem" },
      { id: "testing-strategy", text: "Testing strategy" },
    ]);
  });

  it("ignores lines that only look like headings inside fenced code", () => {
    const markdown = ["## Real", "```bash", "## not a heading", "```", "## Also real"].join("\r\n");

    expect(extractSectionHeadings(markdown).map((heading) => heading.text)).toEqual([
      "Real",
      "Also real",
    ]);
  });
});

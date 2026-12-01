import { describe, expect, it } from "vitest";

import {
  containsPlaceholder,
  findPlaceholderFields,
  findPlaceholderLineNumbers,
  formatContentForDisplay,
  formatPlaceholdersForDisplay,
} from "./placeholders";

describe("containsPlaceholder", () => {
  it.each([
    "[PLACEHOLDER: Your Name]",
    "Jane Doe — [PLACEHOLDER: Professional Title]",
    "  [PLACEHOLDER: Company Name]  ",
    "Led [PLACEHOLDER: Team Size] engineers at [PLACEHOLDER: Company Name]",
  ])("detects the placeholder marker in %j", (text) => {
    expect(containsPlaceholder(text)).toBe(true);
  });

  it.each(["[placeholder: your name]", "[PLACEHOLDER]", "[PLACEHOLDER Your Name]"])(
    "detects the malformed marker %j so typos cannot reach a release",
    (text) => {
      expect(containsPlaceholder(text)).toBe(true);
    },
  );

  // Regression: the earlier convention treated any bracketed text as a placeholder.
  it.each([
    "Jane Doe",
    "API_KEY=[REDACTED]",
    "array[index]",
    "[1, 2, 3]",
    "See [the docs](https://example.com/docs)",
    "const first = items[0];",
    "type Pair = [string, number];",
    "Matches [A-Z]+ in the regex",
    "[PLACEHOLDERS] is a section name",
    "An opening [ without a closing bracket",
  ])("accepts the technical content %j", (text) => {
    expect(containsPlaceholder(text)).toBe(false);
  });
});

describe("findPlaceholderLineNumbers", () => {
  it.each([
    ["on one line", "## Problem\n\n[PLACEHOLDER: The problem]", [3]],
    ["wrapped inside its description", "Intro\n[PLACEHOLDER: The\nproblem]", [2]],
    ["wrapped after its opening bracket", "Intro\n[\n  PLACEHOLDER: The problem]", [2]],
    ["wrapped with Windows line endings", "Intro\r\n\r\n[placeholder:\r\nThe problem]", [3]],
    ["spread over a blank line", "[PLACEHOLDER: One\n\nTwo] and text", [1]],
    ["twice on one line", "[PLACEHOLDER: A] and [PLACEHOLDER: B]", [1]],
    ["on several lines", "[PLACEHOLDER: A]\ntext\n[PLACEHOLDER: B\nC]\n[PLACEHOLDER]", [1, 3, 5]],
  ])("finds a marker %s", (_description, text, lineNumbers) => {
    expect(findPlaceholderLineNumbers(text)).toEqual(lineNumbers);
  });

  it.each([
    "The log shows [REDACTED\nby the sanitizer] here",
    "let ranges = [\n  (0, 4),\n  (4, 8),\n];",
    "See [the\ndocs](https://example.com/docs)",
    "const value = items[\n  index\n];",
    "A placeholder\n[is described] here",
    "- [ ] A task\n- [x] Another task",
  ])("accepts the multiline technical text %j", (text) => {
    expect(findPlaceholderLineNumbers(text)).toEqual([]);
  });
});

describe("findPlaceholderFields", () => {
  it("returns the path of every placeholder in nested objects and lists", () => {
    const content = {
      name: "Jane Doe",
      metadata: { title: "Jane Doe — [PLACEHOLDER: Professional Title]" },
      skills: ["TypeScript", "[PLACEHOLDER: Skill Name]"],
      codeExample: "headers[API_KEY] = [REDACTED]",
      yearsVisible: 3,
      isAvailable: true,
    };

    expect(findPlaceholderFields(content)).toEqual([
      { fieldPath: "metadata.title", value: "Jane Doe — [PLACEHOLDER: Professional Title]" },
      { fieldPath: "skills[1]", value: "[PLACEHOLDER: Skill Name]" },
    ]);
  });

  it("reports a structured claim whose claimStatus is still placeholder", () => {
    const content = {
      metrics: [
        { label: "Passing tests", value: "230", claimStatus: "reported" },
        { label: "Test coverage", value: "98%", claimStatus: "placeholder" },
      ],
    };

    expect(findPlaceholderFields(content)).toEqual([
      { fieldPath: "metrics[1].claimStatus", value: "placeholder" },
    ]);
  });

  it("treats the word placeholder as ordinary text outside claimStatus", () => {
    expect(findPlaceholderFields({ inputPlaceholder: "placeholder", note: "placeholder" })).toEqual(
      [],
    );
  });

  it("returns nothing for fully resolved content", () => {
    expect(findPlaceholderFields({ name: "Jane Doe", tags: ["React", "array[index]"] })).toEqual(
      [],
    );
  });
});

describe("formatPlaceholdersForDisplay", () => {
  it.each([
    ["[PLACEHOLDER: Your Name]", "Your Name"],
    ["[PLACEHOLDER: Start Date] – [PLACEHOLDER: End Date]", "Start Date – End Date"],
    ["Jane Doe — [placeholder: Professional Title]", "Jane Doe — Professional Title"],
    ["[PLACEHOLDER: —]", "—"],
  ])("shows %j as %j", (stored, shown) => {
    expect(formatPlaceholdersForDisplay(stored)).toBe(shown);
  });

  it("leaves a marker without a description visible, so it is still noticed", () => {
    expect(formatPlaceholdersForDisplay("[PLACEHOLDER]")).toBe("[PLACEHOLDER]");
  });

  it.each(["API_KEY=[REDACTED]", "array[index]", "Jane Doe"])(
    "leaves the ordinary text %j unchanged",
    (text) => {
      expect(formatPlaceholdersForDisplay(text)).toBe(text);
    },
  );

  it("does not change what the release check detects in the stored text", () => {
    const stored = "[PLACEHOLDER: Job Title]";

    formatPlaceholdersForDisplay(stored);

    expect(containsPlaceholder(stored)).toBe(true);
    expect(findPlaceholderFields({ role: stored })).toEqual([{ fieldPath: "role", value: stored }]);
  });
});

describe("formatContentForDisplay", () => {
  it("formats every text value in nested content and keeps everything else", () => {
    const content = {
      role: "[PLACEHOLDER: Job Title]",
      positions: [{ period: "[PLACEHOLDER: Start Date] – 2024", isCurrent: true }],
      count: 3,
    };

    expect(formatContentForDisplay(content)).toEqual({
      role: "Job Title",
      positions: [{ period: "Start Date – 2024", isCurrent: true }],
      count: 3,
    });
  });
});

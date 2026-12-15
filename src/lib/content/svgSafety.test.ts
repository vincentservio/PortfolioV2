import { describe, expect, it } from "vitest";

import { findUnsafeSvgContent } from "./loadContent";

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

describe("findUnsafeSvgContent", () => {
  it.each([
    ["a plain drawing", svg('<path d="M0 0h10v10z" fill="#3178c6"/>')],
    ["a quoted reference inside the file", svg('<use xlink:href="#path-1"/>')],
    ["an unquoted reference inside the file", svg("<use href=#shape />")],
    ["a mask by url(#id)", svg('<g mask="url(#mask-a)"/>')],
    ["a quoted url(#id)", svg("<g fill=\"url('#gradient')\"/>")],
    // Official files exported from Inkscape or Illustrator (Python, Datadog).
    ["an editor comment before <svg>", `<!-- Created with Inkscape -->\n${svg("<path/>")}`],
    [
      "an XML declaration and a comment before <svg>",
      `<?xml version="1.0"?>\n<!-- Generator: Adobe Illustrator -->\n${svg("<path/>")}`,
    ],
  ])("accepts %s", (_, source) => {
    expect(findUnsafeSvgContent(source)).toBeNull();
  });

  it.each([
    ["a script", svg("<script>alert(1)</script>"), "a <script> element"],
    ["a quoted external href", svg('<use href="https://example.com/a.svg#x"/>'), "another file"],
    ["an unquoted external href", svg("<use href=https://example.com/a.svg />"), "another file"],
    ["a linked file", svg('<use xlink:href="logo.svg#x"/>'), "another file"],
    ["an external url()", svg('<g fill="url(https://example.com/x)"/>'), "url()"],
    ["a quoted external url()", svg("<g fill=\"url('other.svg#g')\"/>"), "url()"],
    ["an event handler", svg('<rect onload="alert(1)"/>'), "event handler"],
    ["an embedded image", svg('<image href="#x"/>'), "embedded or linked element"],
    ["a non-SVG file", "<html></html>", "does not start with an <svg> element"],
    ["a comment before a non-SVG file", "<!-- x --><html></html>", "does not start with an <svg>"],
    ["an unclosed comment", `<!-- ${svg("<path/>")}`, "does not start with an <svg> element"],
    [
      "a script after a leading comment",
      `<!-- note -->${svg("<script>alert(1)</script>")}`,
      "a <script> element",
    ],
  ])("rejects %s", (_, source, reason) => {
    expect(findUnsafeSvgContent(source)).toContain(reason);
  });
});

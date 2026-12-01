import stylelint from "stylelint";
import { describe, expect, it } from "vitest";

// Runs the real Stylelint configuration against small SCSS snippets, so the
// rules that keep design values in src/styles/_vars.scss cannot silently stop working.
// (A mis-escaped z-index pattern once rejected every value, including the tokens.)

// Not written to disk; the path only selects which configuration applies.
const COMPONENT_STYLESHEET = "src/components/ui/Probe/Probe.module.scss";
const TOKEN_FILE = "src/styles/_vars.scss";

async function findStyleViolations(scss: string, codeFilename = COMPONENT_STYLESHEET) {
  const result = await stylelint.lint({ code: scss, codeFilename });
  return result.results.flatMap((fileResult) => fileResult.warnings.map((warning) => warning.rule));
}

const withTokens = (declarations: string) =>
  `@use "@/styles/vars" as vars;\n\n.probe {\n  ${declarations}\n}\n`;

describe("Stylelint design-token rules", () => {
  it.each([
    ["a hex color", "color: #ff0000;", "color-no-hex"],
    ["a named color", "color: red;", "color-named"],
    ["a color function", "background: rgb(0 0 0 / 50%);", "function-disallowed-list"],
    ["a raw z-index", "z-index: 9999;", "declaration-property-value-allowed-list"],
    ["!important", "width: 10px !important;", "declaration-no-important"],
  ])("rejects %s in a component stylesheet", async (_description, declaration, expectedRule) => {
    expect(await findStyleViolations(withTokens(declaration))).toContain(expectedRule);
  });

  it("rejects class names that are not camelCase", async () => {
    const violations = await findStyleViolations(".project-card {\n  display: block;\n}\n");
    expect(violations).toContain("selector-class-pattern");
  });

  it("accepts token references, including z-index tokens", async () => {
    const declarations = [
      "z-index: vars.$zIndexNavigation;",
      "border: 1px solid vars.$subBorder;",
      "background: vars.$surface;",
      "color: vars.$textPrimary;",
    ].join("\n  ");

    expect(await findStyleViolations(withTokens(declarations))).toEqual([]);
  });

  it("allows color literals in the token file only", async () => {
    const tokenSource = "$probeColor: #48d597;\n$probeOverlay: rgba($probeColor, 0.08);\n";

    expect(await findStyleViolations(tokenSource, TOKEN_FILE)).toEqual([]);
  });
});

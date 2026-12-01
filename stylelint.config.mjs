const CAMEL_CASE = "^[a-z][a-zA-Z0-9]*$";

/** @type {import("stylelint").Config} */
const stylelintConfig = {
  extends: ["stylelint-config-standard-scss"],
  rules: {
    // Class names are accessed from TypeScript as styles.className.
    "selector-class-pattern": [CAMEL_CASE, { message: "Use camelCase class names" }],
    "scss/dollar-variable-pattern": [CAMEL_CASE, { message: "Use camelCase variable names" }],

    // Colors are defined only in src/styles/_vars.scss (see override below).
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": [
      ["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color"],
      { message: "Define colors in src/styles/_vars.scss and reference them as vars.$name" },
    ],

    // Layering must use the shared z-index scale.
    "declaration-property-value-allowed-list": [
      // A regex string: "\\." is a literal dot and "\\$" a literal dollar sign.
      // A single backslash would be dropped by JavaScript, leaving "$" as an
      // end-of-input anchor that never matches (tests/integration/styleLintRules.test.ts).
      { "z-index": ["/^vars\\.\\$zIndex/", "auto", "0"] },
      { message: "Use a vars.$zIndex* variable for z-index" },
    ],

    "declaration-no-important": true,
    "max-nesting-depth": 2,
    "selector-max-compound-selectors": 3,
    "selector-max-id": 0,
  },
  overrides: [
    {
      files: ["src/styles/_vars.scss"],
      rules: {
        "color-no-hex": null,
        "function-disallowed-list": null,
        // Sass `rgba($color, $alpha)` is the readable way to derive transparent tokens.
        "color-function-notation": null,
        "color-function-alias-notation": null,
        "alpha-value-notation": null,
      },
    },
  ],
};

export default stylelintConfig;

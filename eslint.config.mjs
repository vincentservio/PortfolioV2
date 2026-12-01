import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

// Attributes whose values are read or shown to people, so their text must come
// from YAML content. Attributes such as className, id, href and role are not copy.
const COPY_ATTRIBUTE =
  "JSXAttribute[name.name=/^(aria-label|aria-description|alt|title|placeholder)$/]";
const COPY_ATTRIBUTE_MESSAGE =
  'Text in aria-label, aria-description, alt, title and placeholder must come from YAML content through props. alt="" is allowed for decorative images.';

export default defineConfig([
  ...nextCoreWebVitals,
  ...nextTypeScript,

  // eslint-config-next registers the jsx-a11y plugin but enables only a few of
  // its rules, so the full recommended set is turned on here.
  { rules: jsxA11y.flatConfigs.recommended.rules },

  {
    rules: {
      // Styling lives in SCSS files (docs/ENGINEERING_STANDARDS.md#styling).
      "react/forbid-dom-props": ["error", { forbid: ["style"] }],
      "react/forbid-component-props": ["error", { forbid: ["style"] }],

      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "no-nested-ternary": "error",
      "import/no-cycle": "error",
    },
  },

  {
    // Short-form copy comes from YAML (docs/adr/0002-yaml-driven-content.md).
    // jsx-no-literals rejects literal JSX text. no-restricted-syntax rejects
    // literal text in copy attributes. Other attributes stay unrestricted, since
    // class names and technical values are legitimate there. Tests are exempt.
    files: ["src/**/*.tsx"],
    ignores: ["src/**/*.test.tsx"],
    rules: {
      "react/jsx-no-literals": [
        "error",
        { noStrings: false, ignoreProps: true, allowedStrings: ["·", "/", "—", "|"] },
      ],
      "no-restricted-syntax": [
        "error",
        // alt="Profile photo" (an empty or whitespace-only value is allowed)
        { selector: `${COPY_ATTRIBUTE} > Literal[value=/\\S/]`, message: COPY_ATTRIBUTE_MESSAGE },
        // alt={"Profile photo"}
        {
          selector: `${COPY_ATTRIBUTE} > JSXExpressionContainer > Literal[value=/\\S/]`,
          message: COPY_ATTRIBUTE_MESSAGE,
        },
        // alt={`Photo of ${name}`} (template literals with only interpolations are allowed)
        {
          selector: `${COPY_ATTRIBUTE} > JSXExpressionContainer > TemplateLiteral > TemplateElement[value.raw=/[A-Za-z]/]`,
          message: COPY_ATTRIBUTE_MESSAGE,
        },
      ],
    },
  },

  globalIgnores([
    ".next/**",
    "out/**",
    "node_modules/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

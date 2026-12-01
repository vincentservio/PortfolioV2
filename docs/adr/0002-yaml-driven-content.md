# 0002 — YAML-driven content

**Status:** Accepted (BUILD_ORDER_01)

## Context

The owner must be able to replace every heading, label, profile detail and metric without editing React code.

## Decision

- Short-form interface copy lives in `content/copy/*.yaml`. Structured records live in `content/data/*.yaml`.
- `src/lib/content/loadContent.ts` reads the files at build time. `parseContent.ts` parses them with
  `yaml` and validates them against Zod schemas from `schemas.ts` (split by area into `schemas/` in
  BUILD_ORDER_08; the import path is unchanged).
- Schemas are strict. An unknown key is an error, so a typo cannot silently drop content.
- TypeScript types are derived from the schemas with `z.infer`. There are no duplicate hand-written types.
- Errors name the file and every invalid field. They fail both `pnpm content:validate` and `pnpm build`.
- Long-form articles and case studies will use Markdown or MDX (BUILD_ORDER_04 and 06). This is the only exception.
- The ESLint rule `react/jsx-no-literals` rejects literal JSX text in application components.
  `no-restricted-syntax` rejects literal text in the copy attributes (`aria-label`, `aria-description`,
  `alt`, `title`, `placeholder`). Indirect copy that lint cannot see is a code-review item
  (`ENGINEERING_STANDARDS.md`, Content section). This was added in BUILD_ORDER_01.1.
- Placeholders use the reserved marker `[PLACEHOLDER: Description]` (`CLAIMS_LEDGER.md`).
  BUILD_ORDER_01.1 replaced the earlier "any bracketed text" rule, which rejected legitimate
  technical content such as `array[index]`.

## Consequences

- Content errors are caught at build time, never in the browser.
- The YAML parser and Zod never ship to the browser, because loaders run only in Server Components.
- Each new content file needs a schema and an entry in `CONTENT_FILES`.
- No internationalization framework is used.

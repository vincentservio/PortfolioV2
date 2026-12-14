# Engineering standards

These standards apply to every change. Each rule notes **how it is enforced**: automatically
(the named tool fails the check) or by **review** (checked in code review and the BUILD_ORDER_09 audit).

## Principles

Apply single responsibility, separation of concerns, DRY, KISS and YAGNI pragmatically. Prefer composition
and explicit, predictable code. Do not add interfaces, factories, services, repositories, dependency
injection or architectural layers that do not solve an existing problem. _(review)_

## Architecture

- Pages are statically rendered at build time ([ADR 0001](adr/0001-static-first-rendering.md)). _(`next build` fails on dynamic APIs under `output: "export"`)_
- Route components load content and compose presentational components ([ADR 0004](adr/0004-smart-and-dumb-components.md)). _(review)_
- Presentational components never import `@/lib/content/loadContent` or `node:*` modules. _(review. Importing `node:fs` into a client component fails the build.)_
- `"use client"` goes on the smallest interactive component. _(review)_
- No circular imports. _(ESLint `import/no-cycle`)_

## Components

- Before creating a component, check `COMPONENT_INVENTORY.md` and the existing components. Prefer composition. _(review)_
- Extract a component for demonstrated reuse, meaningful behavior or a clear responsibility boundary.
  Do not extract a component just because a block of JSX exists. _(review)_
- Avoid large components with many boolean flags, and avoid universal "render anything" components. _(review)_
- Do not wrap native HTML elements without adding behavior. _(review)_
- Colocate files as `ComponentName/ComponentName.tsx`, `.module.scss` and `.test.tsx`. Do not add barrel `index.ts` files. _(review)_
- Reusable components use named exports. Next.js route files use the default exports the framework requires. _(review)_
- Review a component for mixed responsibilities when it approaches 150 lines. Do not split a cohesive component just to stay under that number. _(review)_

## Styling

- All application styling lives in SCSS files: SCSS Modules for components and `src/styles/` for globals. _(ESLint `react/forbid-dom-props` and `react/forbid-component-props` ban `style`)_
- Shared values come from `src/styles/_vars.scss` through `@use "@/styles/vars" as vars;`. _(review)_
- No color literals outside `_vars.scss`. _(Stylelint `color-no-hex`, `color-named`, `function-disallowed-list`)_
- z-index uses `vars.$zIndex*` tokens. _(Stylelint `declaration-property-value-allowed-list`)_
- No `!important`. _(Stylelint `declaration-no-important`)_
- Use shallow selectors and nest at most two levels deep. _(Stylelint `max-nesting-depth`, `selector-max-compound-selectors`, `selector-max-id`)_
- Class names and SCSS variables are camelCase. _(Stylelint `selector-class-pattern`, `scss/dollar-variable-pattern`)_
- Style mobile first with `min-width` media queries that use the breakpoint tokens. _(review)_
- Do not use Tailwind, CSS-in-JS or JavaScript-driven layout that CSS can handle. _(dependency review)_
- Do not turn every incidental width or grid placement into a token. _(review)_

## Content

- User-facing short-form copy lives in YAML ([ADR 0002](adr/0002-yaml-driven-content.md)). _(ESLint in `src/**/*.tsx`, excluding tests: `react/jsx-no-literals` rejects literal JSX text. `no-restricted-syntax` rejects literal or template text in `aria-label`, `aria-description`, `alt`, `title` and `placeholder`, while still allowing `alt=""`. Regression tests are in `tests/integration/copyLintRules.test.ts`.)_
- **Review requirement:** lint cannot see copy that reaches these attributes indirectly, such as
  `alt={isOpen ? "Close" : "Open"}`, a string constant defined elsewhere, or a string assembled in a helper.
  Reviewers must confirm that every value shown to or announced for people traces back to a content loader.
  _(review)_
- Every content file has a strict Zod schema and an entry in `CONTENT_FILES`. _(`pnpm content:validate`, `pnpm build`, integration tests)_
- Placeholders follow `CLAIMS_LEDGER.md`. _(`pnpm content:release-check`)_

## TypeScript

- Strict mode with `noUncheckedIndexedAccess`. _(tsc)_
- No `any` and no non-null assertions. _(ESLint)_
- Use `unknown` at untrusted boundaries and narrow it with a schema. Avoid `as` assertions that hide real type problems. _(review)_
- Derive types from schemas instead of duplicating them. _(review)_
- Avoid type-level programming the code does not need. _(review)_

## React

- Server Components are the default. _(review)_
- Avoid `useEffect`, `useMemo`, `useCallback`, `memo`, context, custom hooks and global state unless a real requirement needs them. _(review. React Hooks lint rules catch misuse.)_
- Do not store derived values in state. _(review)_
- Use semantic, native elements. Never use a clickable `div`. _(jsx-a11y)_
- Give list items stable keys. Never use array indexes as keys for data that can change. _(review)_

## Naming

| Kind                            | Convention             | Examples                              |
| ------------------------------- | ---------------------- | ------------------------------------- |
| Components, types               | PascalCase             | `ProjectCard`, `EngineeringMetric`    |
| Variables                       | camelCase, descriptive | `featuredProject`, `navigationItems`  |
| Booleans                        | Predicate              | `isMenuOpen`, `hasVideo`              |
| Functions                       | Verb first             | `getProfile`, `formatEmploymentDates` |
| Event handlers / callback props | `handle…` / `on…`      | `handleMenuClose` / `onMenuClose`     |
| Module constants                | UPPER_SNAKE_CASE       | `CONTENT_FILES`                       |
| CSS classes, YAML keys          | camelCase              | `projectTitle`, `professionalTitle`   |
| URLs and slugs                  | kebab-case             | `/projects/response-lab`              |

Avoid `data`, `arr`, `obj`, `val`, `temp`, `res`, `cfg`, `flag`, `utils2` and `processData`.
Conventional short names are fine in a small local scope. _(review)_

## Readability

Prefer explicit control flow, early returns, small cohesive functions and named intermediate values.
Avoid nested ternaries _(ESLint `no-nested-ternary`)_, clever one-liners, dead code and commented-out code.
Comments explain **why**: decisions, constraints, trade-offs and platform surprises. _(review)_

## Testing

See `CONTRIBUTING.md` → Writing tests. Test observable behavior, not implementation details. Never add tests just to raise a count.

## Accessibility

Target WCAG 2.2 AA. Use semantic HTML, a logical heading order, visible focus (`vars.$focusOutline`),
descriptive labels, reduced-motion support (global, in `_reset.scss`), 44 px touch targets, and never
color alone. _(jsx-a11y, axe in Playwright, plus a manual keyboard, contrast and screen-reader pass at BUILD_ORDER_09)_

## Security and privacy

- No secrets, credentials or private data in the repository, screenshots, recordings or fixtures. _(review. `.env*` is gitignored.)_
- No analytics or tracking without documented approval. _(review)_
- External links use safe link behavior. _(review)_
- Dependency install scripts are denied by default. _(pnpm `allowBuilds`)_
- Package versions must be at least 7 days old. _(pnpm `minimumReleaseAge`)_
- No known vulnerabilities in any dependency. _(`pnpm audit`: the CI "Dependency audit" job on every pull request and push to main, and by hand when dependencies change; see `DEPENDENCIES.md`)_

## Dependencies

See `DEPENDENCIES.md`. Pin exact versions. Never use `--force` or legacy peer flags. Install nothing
for a future phase or a post-MVP feature.

## Scope

Implement only the authorized build phase (`BUILD_ORDER.md`). _(review)_

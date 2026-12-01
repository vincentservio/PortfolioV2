# 0003 — Namespaced SCSS design tokens

**Status:** Accepted (BUILD_ORDER_01)

## Context

The design depends on a precise emerald-and-charcoal palette. Local, invented colors would erode it quickly.

## Decision

- `src/styles/_vars.scss` is the only place shared visual values are defined.
- Component stylesheets are SCSS Modules that import tokens with `@use "@/styles/vars" as vars;`.
  Next.js (Turbopack) resolves the `@/` alias from `tsconfig.json`. The BUILD_ORDER_01 production
  build confirmed this, and the compiled CSS contains the token values.
- Stylelint rejects:
  - hex colors, named colors and color functions outside `_vars.scss`
  - z-index values that are not `vars.$zIndex*` tokens
  - `!important`
  - deep nesting
  - class names that are not camelCase
- ESLint rejects the `style` prop.
- There is no TypeScript copy of the palette. If runtime theming is ever required, expose these tokens
  as CSS custom properties generated from `_vars.scss`.

## Consequences

- Changing a token changes the whole site.
- A new color must be added to `_vars.scss` first. This friction is intentional.

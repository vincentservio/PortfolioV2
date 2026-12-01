# 0004 — Smart and dumb components

**Status:** Accepted (BUILD_ORDER_01)

## Decision

- **Route components** (`src/app/**/page.tsx`, `layout.tsx`) are Server Components and form the smart
  layer. They load validated content and compose the page. No separate "container" components are created.
- **Presentational components** (`src/components/**`, from BUILD_ORDER_02) receive typed props and render them.
  They never read files, load YAML or coordinate application state. Small local UI state, such as whether
  a menu is open, is allowed when it is the component's own responsibility.
- `"use client"` goes on the smallest interactive component, never on a whole page.

## Consequences

Presentational components can be tested by passing props, without touching the filesystem or using mocks.

# 0006 — Node.js pinned per project through pnpm

**Status:** Accepted (BUILD_ORDER_01)

## Context

The development machine had Node 22.12.0, which predates many Node 22 security releases.
CI and contributors may have other versions installed.

## Decision

Declare Node in `package.json`:

```json
"devEngines": { "runtime": { "name": "node", "version": "24.22.3", "onFail": "download" } }
```

`pnpm install` downloads that exact Node build into `node_modules` and records its integrity in
`pnpm-lock.yaml`. Every `pnpm <script>` runs on it. CI installs pnpm and lets pnpm provide Node,
so there is one source of truth and no `.nvmrc`.

## Consequences

- Local, CI and contributor environments run the same Node version without changing global installs.
- Upgrading Node means editing one field and running `pnpm install`.
- Running `node` or `npx` directly, outside `pnpm`, uses the machine's global Node. Use `pnpm exec` instead.

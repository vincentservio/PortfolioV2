# Dependencies

Selected on 2026-11-24 for BUILD_ORDER_01. Every direct dependency is pinned to an exact
version in `package.json`. `pnpm-lock.yaml` pins the full tree.

## Selection policy

1. Choose the newest stable release within a mutually compatible major version.
2. Choose a release published at least 7 days before selection. `minimumReleaseAge` in
   `pnpm-workspace.yaml` enforces the same rule for transitive dependencies.
3. Peer dependency and `engines` ranges must be satisfied without `--force` or legacy peer flags.
4. `pnpm audit` must report no known vulnerabilities. CI enforces this: the "Dependency audit" job in
   `.github/workflows/quality.yml` runs `pnpm audit` on every pull request and push to main and fails on
   any advisory, of any severity, or if the registry cannot be reached. It reads only `pnpm-lock.yaml`;
   nothing is installed. A new advisory can make it fail without a code change: fix it as below
   (lockfile-only update within existing ranges where possible), never with `audit --fix --force`.
5. Install nothing for a later build phase.

## Runtime

| Tool    | Version | Source of truth                       | Reason                                                                                                                                                                                                                                                      |
| ------- | ------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js | 24.22.3 | `package.json` → `devEngines.runtime` | LTS with maintenance until April 2028. Patched security release from 2026-11-10. Widely supported by static hosts. pnpm downloads it per project, so a machine's global Node version does not matter ([ADR 0006](adr/0006-project-pinned-node-runtime.md)). |
| pnpm    | 12.21.0 | `package.json` → `packageManager`     | pnpm switches to this version automatically. 12.23.0 was less than 7 days old.                                                                                                                                                                              |

Node 26 is the Active LTS line. Node 24 was chosen for wider hosting and tooling support.
Node 22 was rejected because its maintenance ends in April 2027.

## Application dependencies

| Package        | Version | Purpose                                                                                        |
| -------------- | ------- | ---------------------------------------------------------------------------------------------- |
| `next`         | 16.4.6  | App Router and static export                                                                   |
| `react`        | 19.3.1  | UI                                                                                             |
| `react-dom`    | 19.3.1  | UI                                                                                             |
| `geist`        | 1.9.2   | Geist and Geist Mono, served locally through `next/font` with no network request at build time |
| `yaml`         | 2.9.1   | YAML parsing at build time. Never shipped to the browser.                                      |
| `zod`          | 4.6.7   | Content schemas and schema-derived types                                                       |
| `lucide-react` | 1.74.0  | Icons for the mobile navigation tabs and IconButton. Added in BUILD_ORDER_02 (see below).      |

### lucide-react (added in BUILD_ORDER_02)

- **Why:** the approved mobile navigation uses icon-and-label tabs, and IconButton needs icons. One
  consistent library is simpler than hand-drawn SVG components.
- **Version:** 1.74.0 (published 2026-11-17), the newest release at least 7 days old on 2026-11-25.
  Releases 1.75.0 to 1.79.0 were younger. pnpm's `minimumReleaseAge` accepted it.
- **Compatibility and security:** the peer dependency is `react ^16.5.1 || … || ^19.0.0`, which React 19.3.1
  satisfies. It has no runtime dependencies and no install scripts, uses the ISC license, and `pnpm audit` is clean.
- **Usage:** direct named imports (`import { House } from "lucide-react"`), so only used icons are
  bundled. Icons are `aria-hidden="true"` by default. Lucide 1.x has no brand icons (GitHub,
  LinkedIn), so social links are text-only.

### react-markdown (added in BUILD_ORDER_04)

| Package          | Version | Purpose                                                    |
| ---------------- | ------- | ---------------------------------------------------------- |
| `react-markdown` | 10.1.0  | Renders the Markdown case studies, on the server only (04) |

- **Why:** case studies are long-form Markdown (`content/case-studies/`). Writing a Markdown parser by
  hand would be unsafe and hard to maintain.
- **Why not MDX:** no case study needs embedded components. MDX would add a compiler and allow code in content.
- **Why not `marked`:** it has no dependencies, but it produces an HTML string that must be injected with
  `dangerouslySetInnerHTML`, and it passes raw HTML through. `react-markdown` builds React elements,
  escapes or drops raw HTML (`skipHtml` is set), and removes unsafe link protocols such as `javascript:`
  with its default URL transform.
- **Version:** 10.1.0, published 2025-03-07, the newest release. Well past the 7-day policy; pnpm's
  `minimumReleaseAge` accepted all 75 transitive packages (the unified, remark and micromark ecosystem).
- **Compatibility and security:** peer dependencies `react >=18` and `@types/react >=18` are satisfied by
  19.3.1 and 19.3.0. MIT license. No install scripts. `pnpm install --frozen-lockfile` and `pnpm audit`
  (no known vulnerabilities) were run after adding it.
- **Bundle impact:** `CaseStudyArticle` is a Server Component, so the library runs at build time and is not
  shipped to the browser.

## Development dependencies

| Package                                          | Version        | Purpose                                                                                |
| ------------------------------------------------ | -------------- | -------------------------------------------------------------------------------------- |
| `typescript`                                     | 6.0.3          | Type checking                                                                          |
| `@types/node`                                    | 24.19.2        | Matches the Node 24 runtime                                                            |
| `@types/react`, `@types/react-dom`               | 19.3.0         | React types                                                                            |
| `sass`                                           | 1.108.2        | SCSS compilation (a Next.js peer dependency)                                           |
| `eslint`                                         | 9.39.5         | Linting                                                                                |
| `eslint-config-next`                             | 16.4.6         | Next.js, React, React Hooks, import and TypeScript rules                               |
| `eslint-plugin-jsx-a11y`                         | 6.10.2         | Full recommended accessibility rule set. Already a dependency of `eslint-config-next`. |
| `stylelint`                                      | 18.0.0         | SCSS linting and token enforcement                                                     |
| `stylelint-config-standard-scss`                 | 18.0.0         | Standard SCSS rules                                                                    |
| `prettier`                                       | 3.10.1         | Formatting for TS, SCSS, YAML, Markdown and JSON                                       |
| `vitest`                                         | 5.1.0          | Unit, integration and component tests                                                  |
| `vite`                                           | 8.3.8          | Vitest peer dependency. Also resolves the tsconfig `@/*` alias for tests.              |
| `jsdom`                                          | 31.0.1         | DOM environment for component tests                                                    |
| `@testing-library/react`, `@testing-library/dom` | 16.3.3, 10.4.2 | Component tests                                                                        |
| `@playwright/test`                               | 1.65.1         | Browser smoke tests                                                                    |
| `@axe-core/playwright`                           | 4.14.0         | Automated accessibility checks                                                         |
| `tsx`                                            | 4.23.15        | Runs the TypeScript scripts in `scripts/` with the `@/*` alias                         |

**Browser binaries (BUILD_ORDER_09).** For cross-browser QA, Firefox and WebKit were downloaded with the pinned
tooling (`pnpm exec playwright install firefox webkit`: Firefox 159.0, WebKit 27.2). These are local browser
binaries managed by Playwright, not project dependencies: `package.json` and the lockfile are unchanged, and CI
still installs Chromium only.

## Newer versions that were not selected

| Package                | Newest  | Reason                                                                                       |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `typescript`           | 7.0.2   | `typescript-eslint@8.74.0` (used by `eslint-config-next`) supports only `typescript <6.1.0`. |
| `eslint`               | 10.15.0 | `eslint-plugin-react@7.37.5` and `eslint-plugin-jsx-a11y@6.10.2` support ESLint 9 at most.   |
| `stylelint`            | 18.1.0  | Published less than 7 days before selection.                                                 |
| `vitest`               | 5.1.1   | Published less than 7 days before selection.                                                 |
| `@axe-core/playwright` | 4.14.1  | Published on the selection date.                                                             |

## Packages that were not installed

- `@vitejs/plugin-react`: Vite 8 transforms JSX itself, using the tsconfig `jsx` setting.
- `vite-tsconfig-paths`: Vite 8 has native `resolve.tsconfigPaths`.
- `@testing-library/jest-dom`, `@testing-library/user-event`: the components' interactions are
  native (button click, link). RTL's `fireEvent` covers the component tests, and Playwright covers
  keyboard behavior in a real browser.
- Storybook or any other component workshop: the development-only `/preview` route covers visual inspection.
- `clsx` or `classnames`: `src/lib/joinClassNames.ts` (one line) is enough.
- `madge`: the `import/no-cycle` rule (already available through `eslint-config-next`) detects cycles.
- `server-only`: importing `node:fs` into a client component already fails the build.
  Revisit if a server module that does not use the filesystem appears.
- A static file server: `scripts/serve-static-export.ts` (Node `http`, about 50 lines) serves `out/` for tests.

## Install scripts

pnpm 12 blocks dependency install scripts by default. `pnpm-workspace.yaml` explicitly denies
the scripts for `esbuild` and `@parcel/watcher`. Both ship prebuilt platform binaries as optional
dependencies. The tools that use them (`tsx` and `sass`) were verified to work without the scripts.

## Security advisories

**Status on 2026-12-10 (REVAMP_05): resolved.** `pnpm audit` reports no known vulnerabilities (and `pnpm audit
--prod` none). Only `pnpm-lock.yaml` changed: 8 lines, two packages. `package.json`, `pnpm-workspace.yaml`
(`minimumReleaseAge`, `allowBuilds`) and every direct dependency are unchanged; no override or exception was
used.

| Advisory            | Package           | Severity (audit) | Affected          | Fixed in | Path (development only)                                                                                                    | Resolution |
| ------------------- | ----------------- | ---------------- | ----------------- | -------- | -------------------------------------------------------------------------------------------------------------------------- | ---------- |
| GHSA-ghv9-86vm-4v8m | cross-spawn 7.0.6 | Critical         | ≥ 7.0.0 < 7.1.0   | 7.1.0    | `eslint` → `cross-spawn` (also via `eslint-config-next` → … → `eslint`)                                                    | 7.1.2      |
| GHSA-m6qr-m48x-3xhh | cross-spawn 7.0.6 | High             | ≥ 7.0.4 < 7.1.0   | 7.1.0    | same                                                                                                                       | 7.1.2      |
| GHSA-w3gc-668g-rf8f | cross-spawn 7.0.6 | High             | ≥ 7.0.0 < 7.1.1   | 7.1.1    | same                                                                                                                       | 7.1.2      |
| GHSA-3924-r96c-gp9w | minimatch 11.0.9  | Low              | ≥ 11.0.6 ≤ 11.0.9 | 11.0.10  | `eslint-config-next` → `typescript-eslint` / `eslint-plugin-import` → `@typescript-eslint/typescript-estree` → `minimatch` | 11.0.10    |

- **Exposure:** all four are transitive development dependencies of the linters. None is in the static
  export. The cross-spawn issues are command or argument injection on Windows when spawning batch files or
  non-plain commands (ESLint uses cross-spawn only for `--init`, `--mcp`, `--inspect-config` and
  `--env-info`); the minimatch issue is a cache-weighting bypass in its shared matcher cache.
- **Why these versions:** `eslint@9.39.5` declares `cross-spawn ^7.0.6` and
  `@typescript-eslint/typescript-estree@8.73.0` declares `minimatch ^11.0.1`, so both fixes are inside the
  existing ranges. cross-spawn 7.1.2 (published 2026-11-29) also fixes a Windows batch-file regression in
  7.1.0. minimatch 11.0.10 (2026-11-30) is the newest version older than 7 days; 11.0.11 and 11.0.12 were
  excluded by `minimumReleaseAge`, as intended.
- **Commands:** `pnpm update cross-spawn`, then `pnpm update minimatch`; the `minimatch@3.1.5` copies used by
  other packages were not changed. `pnpm install --frozen-lockfile`, `pnpm audit` and `pnpm check` pass.
- **Not done:** `eslint` 9.39.5 is marked deprecated in favor of 10.x. A major ESLint upgrade is unrelated to
  these advisories and was not made.

## Upgrading

1. Check peer and engine ranges with `pnpm view <package>@<version> peerDependencies engines`.
2. Update the exact version in `package.json`, run `pnpm install`, then run `pnpm check` and `pnpm audit`.
3. Update this file.

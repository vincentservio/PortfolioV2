# Dependencies

Selected on 2026-11-24 for BUILD_ORDER_01. Every direct dependency is pinned to an exact
version in `package.json`. `pnpm-lock.yaml` pins the full tree.

## Selection policy

1. Choose the newest stable release within a mutually compatible major version.
2. Choose a release published at least 7 days before selection. `minimumReleaseAge` in
   `pnpm-workspace.yaml` enforces the same rule for transitive dependencies.
3. Peer dependency and `engines` ranges must be satisfied without `--force` or legacy peer flags.
4. `pnpm audit` must report no known vulnerabilities.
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

## Open security advisories

### cross-spawn 7.0.6: fix blocked by the release-age policy

**Status on 2026-12-01 (SECURITY_PATCH_01): not fixed.** Policy item 4 is not met: `pnpm audit` reports one
critical advisory. No dependency, override or policy setting was changed.

Version 7.0.6 is the only resolved version. Its only direct parent is `eslint@9.39.5`, which accepts `^7.0.6`. It
is a development tool and is not in the export (`pnpm audit --prod` is clean). All three advisories affect Windows only:

| Advisory                              | Severity | Affected 7.x versions | Fixed in | In `pnpm audit` on 2026-12-01 |
| ------------------------------------- | -------- | --------------------- | -------- | ----------------------------- |
| GHSA-ghv9-86vm-4v8m (CVE-2026-137199) | Critical | 7.0.0 to 7.0.6        | 7.1.0    | Yes                           |
| GHSA-w3gc-668g-rf8f (CVE-2026-137197) | High     | 7.0.0 to 7.1.0        | 7.1.1    | No                            |
| GHSA-m6qr-m48x-3xhh (CVE-2026-137198) | Medium   | 7.0.4 to 7.0.6        | 7.1.0    | No                            |

The maintainer rates the first one high. The last two are only in the maintainer's repository so far, so **a clean
audit does not prove that all three are fixed.**

**Use 7.1.2.** Version 7.1.0 is still affected by GHSA-w3gc-668g-rf8f. It also broke some Windows batch files, which
7.1.2 fixes. Version 7.1.2 is in ESLint's range, has the same dependencies and Node.js requirement as 7.0.6, and
has no install scripts, so no override or ESLint upgrade is needed. It has not been installed or tested here.

**What blocks it:** `minimumReleaseAge` (7 days). In an isolated copy, `pnpm update` kept 7.0.6, and pnpm rejected
an exact override to 7.1.0 with `ERR_PNPM_NO_MATURE_MATCHING_VERSION`. Version 7.1.2 is eligible from
2026-12-06 03:57:01 UTC.

**To apply it, with approval, once it is eligible:**

1. Run `pnpm update cross-spawn --depth Infinity`.
2. Compare `package.json`, `pnpm-workspace.yaml` and `pnpm-lock.yaml`. Only the lockfile's `cross-spawn` entries
   should change, to 7.1.2. Check a later version before using it. If anything else changed, stop and review it.
3. Run `pnpm why cross-spawn`, `pnpm install --frozen-lockfile`, `pnpm audit`, `pnpm check` and
   `pnpm content:release-check`. The release check must still reject unfinished content.
4. Update this section.

**To apply it sooner,** approve an exception for this exact version by adding this to `pnpm-workspace.yaml`. Keep
`minimumReleaseAge`, follow the steps above, and remove the exception after 2026-12-06 03:57:01 UTC:

```yaml
minimumReleaseAgeExclude:
  - cross-spawn@7.1.2
```

**Until then,** on Windows, do not run ESLint with `--init`, `--mcp`, `--inspect-config` or `--env-info`. ESLint's
own code uses `cross-spawn` for these options. `pnpm lint` and `pnpm check` do not use them.

## Upgrading

1. Check peer and engine ranges with `pnpm view <package>@<version> peerDependencies engines`.
2. Update the exact version in `package.json`, run `pnpm install`, then run `pnpm check` and `pnpm audit`.
3. Update this file.

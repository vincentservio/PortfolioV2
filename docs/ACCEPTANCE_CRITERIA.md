# Acceptance criteria

Each phase passes only when all of its criteria are met and the evidence has been recorded.
A check that could not run is reported as **not run**, never as passing.

## BUILD_ORDER_01 — Application foundation

| Criterion                                     | Evidence                                                                    |
| --------------------------------------------- | --------------------------------------------------------------------------- |
| Repository initialized                        | `git init` (branch `main`); `package.json`, `pnpm-lock.yaml`                |
| Dependency versions documented and exact      | `docs/DEPENDENCIES.md`; no `^` or `~` ranges in `package.json`              |
| Installation succeeds with lockfile           | `pnpm install --frozen-lockfile`                                            |
| Strict TypeScript                             | `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`); `pnpm typecheck`    |
| Application renders                           | `pnpm test` (component), `pnpm test:e2e`                                    |
| SCSS Modules compile with central tokens      | `pnpm build`; token values appear in the compiled CSS                       |
| One authoritative variable source             | `src/styles/_vars.scss`; Stylelint color rules                              |
| No application-authored inline styling        | ESLint `react/forbid-dom-props`; no `style=` in `out/index.html`            |
| YAML parsed and validated, with useful errors | `src/lib/content/parseContent.test.ts`, `tests/integration/content.test.ts` |
| Placeholders allowed in development           | `pnpm content:validate` and `pnpm build` pass with placeholder content      |
| Release check reports placeholders            | `pnpm content:release-check` exits with an error and lists each field       |
| Format, lint, style lint and types pass       | `pnpm format:check`, `pnpm lint`, `pnpm lint:styles`, `pnpm typecheck`      |
| Tests pass                                    | `pnpm test`, `pnpm test:e2e`                                                |
| Production build and static export            | `pnpm build` produces `out/index.html` and `out/404.html`                   |
| CI configured, no deployment                  | `.github/workflows/quality.yml`                                             |
| Documentation and Cursor rules exist          | `docs/`, `README.md`, `CONTRIBUTING.md`, `.cursor/rules/`                   |
| No backend or unauthorized features           | Dependency list; only the foundation preview route exists                   |

**Status:** conditionally accepted after review. The conditions were addressed in BUILD_ORDER_01.1.

## BUILD_ORDER_01.1 — Foundation review and corrections

| Criterion                                          | Evidence                                                                                                                                                     |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Legitimate bracketed technical content is accepted | `src/lib/content/placeholders.test.ts` (technical-content regression cases)                                                                                  |
| Explicit placeholders are rejected at release      | `pnpm content:release-check` lists 6 `[PLACEHOLDER: …]` fields and exits 1 (expected while placeholders remain)                                              |
| Content uses the documented convention             | `content/copy/common.yaml`, `content/data/profile.yaml`                                                                                                      |
| Copy attributes are enforced                       | ESLint `no-restricted-syntax`; `tests/integration/copyLintRules.test.ts`; review requirement in `ENGINEERING_STANDARDS.md`                                   |
| Dev server verified                                | Dev server started; content, tokens, hot SCSS updates, YAML updates after a refresh, and console checked; temporary edits restored and confirmed by checksum |
| Dependencies reproducible                          | Exact pins, `--frozen-lockfile` install, a Linux x64 Node runtime in the lockfile, all tools on Node 24.22.3, `pnpm audit`                                   |
| Static test server reviewed                        | Malformed-URL crash fixed; `tests/e2e/static-export-server.spec.ts`                                                                                          |
| Design references                                  | Absent and recorded in `docs/references/README.md`. Visual fidelity is **not** reference-verified.                                                           |

## BUILD_ORDER_02 — Design system and shared components

| Criterion                                                  | Evidence                                                                                                                                                                                                |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared components with clear responsibilities              | `COMPONENT_INVENTORY.md`; component tests under `src/components/**`                                                                                                                                     |
| Smart and dumb boundaries                                  | Only `src/app/**` imports `loadContent`. Components take typed props. `PrimaryNavigation` is the only client component.                                                                                 |
| Styling stays in SCSS and tokens                           | `pnpm lint:styles`; `tests/integration/styleLintRules.test.ts`; no new tokens were needed                                                                                                               |
| No hardcoded copy                                          | `pnpm lint` (`jsx-no-literals`, copy-attribute rule); every label comes from YAML                                                                                                                       |
| New YAML is validated                                      | `navigation.yaml`, `socials.yaml`, `scaffolds.yaml`, `preview.yaml` and the extended `common.yaml` are in `CONTENT_FILES`; `tests/integration/content.test.ts`, `navigation.test.ts`, `schemas.test.ts` |
| Navigation works on desktop and mobile, with no dead links | `tests/e2e/app-shell.spec.ts`; `tests/integration/navigation.test.ts`                                                                                                                                   |
| Responsive foundations                                     | `tests/e2e/responsive.spec.ts` (320, 390, 768, 1024 and 1440 px; grid placement)                                                                                                                        |
| Keyboard and automated accessibility                       | Skip link, tab order and visible focus in `app-shell.spec.ts`; axe on all 6 routes in both projects                                                                                                     |
| Static export                                              | `pnpm build` produces 6 routes plus 404; `/preview` is absent from `out/`                                                                                                                               |
| Visual fidelity                                            | **Not verified.** The design references are missing (`docs/references/README.md`).                                                                                                                      |

## BUILD_ORDER_03 — Overview homepage

**Status:** implemented, awaiting review. The references were added on 2026-11-25 (`docs/references/README.md`).

| Criterion                            | Evidence                                                                                                                                                                                |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design reference gate                | `docs/references/desktop/overview.png`, `mobile/overview.png` (checksums match the supplied originals); supplementary blueprint recorded as non-authoritative                           |
| Homepage sections from the reference | Profile, availability, metrics, tech stack, experience, featured project, more projects, two project cards, engineering philosophy, résumé and contact access (`src/app/page.test.tsx`) |
| Built from reusable components       | 8 portfolio components plus existing primitives (`COMPONENT_INVENTORY.md`); `SummaryCard` used twice; Card, SectionHeading, Tag, StatusBadge, ButtonLink reused throughout              |
| Smart and dumb separation            | Only `page.tsx` loads content; portfolio components take typed props; no new client components                                                                                          |
| All copy and facts from YAML         | `copy/overview.yaml`, `data/{profile,metrics,skills,experience,projects}.yaml`, all in `CONTENT_FILES`; `pnpm lint` (copy rules)                                                        |
| Claim-status schema                  | `claimStatus` on metrics and projects; `evidenceUrl` required when verified; release check rejects `claimStatus: placeholder` (`schemas.test.ts`, `placeholders.test.ts`)               |
| No fabricated content or media       | Fictional reference content replaced by placeholders; portrait is a labeled placeholder frame; the product window is an HTML illustration captioned as such, with synthetic values      |
| Recorded demonstrations only         | The demo action is "Watch recorded demos" → `/demos`; no live or "interactive" demo                                                                                                     |
| Styling in SCSS with central tokens  | `pnpm lint:styles`; no new tokens; no `style=` in `out/index.html`                                                                                                                      |
| Responsive, no horizontal overflow   | `responsive.spec.ts` at 320, 375, 390, 640, 768, 1024, 1280, 1440 and 1920 px; desktop row placement and mobile reading order                                                           |
| Accessibility                        | One h1, named regions, axe WCAG 2.2 A/AA on every route in both projects (`app-shell.spec.ts`); verified claims labeled in text. Manual audit remains BUILD_ORDER_09                    |
| Full quality suite                   | `pnpm check` passed: 11 content files valid, 173 unit and component tests, static build of 6 routes plus 404, 52 browser tests                                                          |
| Release check reports placeholders   | `pnpm content:release-check` exits 1 and lists 44 placeholders, including 7 `claimStatus` records (expected until the owner supplies content)                                           |
| Visual fidelity                      | Rendered screenshots at 1440, 1280, 1024, 768, 390 and 320 px compared with the references. Layout, hierarchy and styling match; differences are listed in the phase report             |

Foundation corrections completed earlier in this phase, while it was blocked:

| Correction                                                     | Evidence                                                                                                                                                                                            |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Card default variant does not depend on a missing CSS class | `Card.tsx` uses an explicit `VARIANT_CLASS_NAMES` map (`default` adds no modifier)                                                                                                                  |
| B. Shared destination policy                                   | `src/lib/destinations.ts` and its tests (29 cases); used by `schemas.ts` and `ButtonLink`                                                                                                           |
| C. Required navigation items                                   | Each of the five ids exactly once, with the route derived from the id; `schemas.test.ts` covers missing, duplicate, overridden-route and unknown-id cases                                           |
| D. Dev-only content and release                                | `isDevelopmentOnly` on `previewCopy`. A temporary placeholder in `preview.yaml` did not block the release check, and a temporary schema error there was still reported. Both changes were reverted. |

## BUILD_ORDER_03.1 — Application window and scrolling

**Status:** accepted. Implements the amendment; the original 03.1 specification was not
available in the repository.

| Criterion                                          | Evidence                                                                                                                                                                                     |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One consistent outer window on every route         | `application-window.spec.ts`: at 1440 × 900 every route measures header 0–73, main 73–855, footer 855–900; document height equals the viewport                                               |
| Header and footer stationary while content scrolls | Same spec: wheel scrolling a 4000 px in-browser fixture on `/projects` moves only `main`; `window.scrollY` stays 0                                                                           |
| Overview fits at supported desktop sizes           | Measured with temporary concise fixture content (restored, checksums verified): fits at 2560 × 1440, 1920 × 1200, 1920 × 1080 and 1680 × 1050; scrolls inside `main` below that (see report) |
| One scroll container, no iframe, no JavaScript     | CSS only (`$applicationWindow`, `layout.module.scss`); no `<iframe>` on any route                                                                                                            |
| Navigation, back and forward                       | Native Next.js scrolling; every newly opened page starts at `scrollTop` 0, including after back and forward                                                                                  |
| Keyboard access                                    | Skip link then Page Down scrolls `main`; every focused element in `main` is scrolled fully into view                                                                                         |
| Fallbacks                                          | 1440 × 560 (short window), 720 × 450 (200% zoom), 390 × 844 (phone) and print all use ordinary page scrolling                                                                                |
| Full quality suite                                 | `pnpm check` passed: 11 content files, 173 unit and component tests, static build, 61 browser tests                                                                                          |

## BUILD_ORDER_03.2 — Compact dashboard refinement

**Status:** accepted (the 152 px at 1366 × 768 is accepted). Measured on the production export with the normal development
content (placeholders displayed concisely), not substituted sample data.

| Criterion                                         | Evidence                                                                                                                                                   |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fits without scrolling at the six targets         | `overview-dashboard.spec.ts` measures main `scrollHeight` ≤ `clientHeight` at 2560 × 1440, 1920 × 1080, 1680 × 1050, 1600 × 900, 1536 × 864 and 1440 × 900 |
| No clipping, every section and the footer visible | Same spec: every card fully inside main, no element outside its card, footer inside the viewport                                                           |
| 1366 × 768 optimized                              | **Not met:** content 810 px in a 658 px main (scrolls 152 px); every card remains reachable and unclipped                                                  |
| 1280 × 720 and shorter windows scroll gracefully  | Content scrolls 252 px inside main; `application-window.spec.ts` fallbacks unchanged                                                                       |
| Concise placeholder display                       | `formatContentForDisplay`; `page.test.tsx` finds no raw marker and an em dash for each unresolved metric                                                   |
| Release still rejects placeholders                | `pnpm content:release-check` exits 1 with 44 placeholders (7 `claimStatus`); `releasePlaceholders.test.ts`                                                 |
| Shared components keep their defaults             | Card, SectionHeading and BentoGrid default spacing restored; overview sets custom properties only                                                          |
| Verified claims                                   | Owner status plus public `evidenceUrl` or private `evidenceNote`; a link alone never shows as verified (`schemas.test.ts`, `ProjectMetrics.test.tsx`)      |
| Mobile                                            | Natural scrolling; portrait/headline overlap fixed and covered at 320, 390 and 768 px                                                                      |
| Full quality suite                                | `pnpm check`: 11 content files, 187 Vitest tests, static export, 73 Playwright tests; `pnpm audit`: no known vulnerabilities                               |

## BUILD_ORDER_04 — Case studies catalog and project details

**Status:** accepted. No case-study design references exist (only the supplementary
blueprint thumbnails), so visual fidelity is **not reference-verified**; the pages follow the written
requirements and the established design system.

| Criterion                                           | Evidence                                                                                                                                                                      |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog and case study routes, statically exported  | `pnpm build`: `/projects` plus `/projects/clipboard-security-sanitizer`, `/ai-resume-workspace`, `/response-lab` (`generateStaticParams`, `dynamicParams = false`)            |
| Unknown slug is a 404                               | `projects.spec.ts`                                                                                                                                                            |
| Homepage links reach the right case study           | `page.test.tsx` (hrefs) and `projects.spec.ts` (clicks)                                                                                                                       |
| Category filtering                                  | `ProjectCatalog.test.tsx` (ids, `aria-pressed`, featured participates, empty state); `projects.spec.ts` against real content                                                  |
| One project record, reused everywhere               | `data/projects.yaml` only; Markdown has no frontmatter; schema checks unique slugs, known categories, https repository URLs, optional media and architecture                  |
| Long-form content maintainable                      | Plain Markdown in `content/case-studies/<slug>.md`; `pnpm content:validate` checks every project has one and its headings are unique; CONTRIBUTING.md explains how to add one |
| Placeholders distinguishable, release still rejects | Draft paragraphs labeled "To be written"; "Draft, details awaiting confirmation" badge; `pnpm content:release-check` exits 1 with 73 placeholders (20 case-study lines)       |
| No fabricated claims shown as verified              | All project and metric records remain `claimStatus: placeholder`; no repository links invented                                                                                |
| Private evidence never published                    | Loaders strip `evidenceNote`; `private-evidence.spec.ts` scans all of `out/`; synthetic-note test: 0 occurrences, planted leak caught; content restored (checksum verified)   |
| Desktop window and mobile scrolling                 | `projects.spec.ts`: table-of-contents jump scrolls only main (header 0–65, footer 855–900 unchanged); phone uses page scrolling; no horizontal overflow at 320–1920 px        |
| Overview containment unchanged                      | `overview-dashboard.spec.ts`: all six targets still fit                                                                                                                       |
| Accessibility (automated)                           | axe WCAG 2.2 A/AA on the catalog and all three case studies; manual audit remains BUILD_ORDER_09                                                                              |
| Quality suite                                       | `pnpm check`: 12 content files, 221 Vitest tests, static export, 92 Playwright tests; `pnpm audit` clean; `pnpm install --frozen-lockfile` clean                              |

## BUILD_ORDER_05 — Recorded demonstrations

**Status:** accepted. No demonstration design reference exists, so visual fidelity is
**not reference-verified**. No real recording has been supplied: all three demonstrations are `planned`.

| Criterion                                             | Evidence                                                                                                                                                                                                                                                                                              |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog and demonstration routes, statically exported | `pnpm build`: `/demos` plus three `/demos/<slug>` pages (`generateStaticParams`, `dynamicParams = false`); unknown slug 404 (`demos.spec.ts`)                                                                                                                                                         |
| Records reference real projects and real files        | `demosSchema`; `findContentReferenceErrors()` (project slugs, files in `public/`); `getDemos()` fails the build on a missing file (`demos.test.ts`)                                                                                                                                                   |
| Missing media handled honestly                        | `MediaPlaceholder`, no `<video>` or buttons on planned pages, no duration shown, no failed page, image or media requests (`demos.spec.ts`, `DemoMedia.test.tsx`)                                                                                                                                      |
| Native playback supported                             | `DemoMedia`: `<video controls preload="metadata">`, sources with types, captions `<track>`, download fallback, no autoplay (`DemoMedia.test.tsx`)                                                                                                                                                     |
| **Actual playback**                                   | **Verified once, manually**, with a 2-second synthetic WebM and WebVTT fixture on a temporary build: paused at load, played from the keyboard (Space) to 1.22 s, captions cue loaded, axe clean. Fixture and content change removed and verified absent from `out/`. Not part of the automated suite. |
| Project navigation                                    | Overview, catalog and case study link to `/demos/<slug>` with an availability-honest label (`demos.spec.ts`)                                                                                                                                                                                          |
| Desktop window and mobile scrolling                   | Demo page scrolls inside main (457 px) with header 0–65 and footer 855–900 fixed; phone uses page scrolling; no horizontal overflow at 320–1920 px                                                                                                                                                    |
| BUILD_ORDER_04 corrections                            | A: catalog grid h2 (`ProjectCatalog.test.tsx`, every filter state). B: `common.yaml → evidence`. C: back link in the PageHeader eyebrow. D: deterministic synthetic-note test (`tests/integration/projects.test.ts`)                                                                                  |
| Overview containment unchanged                        | `overview-dashboard.spec.ts`: all six targets pass                                                                                                                                                                                                                                                    |
| Quality suite                                         | `pnpm check`: 14 content files, 253 Vitest tests, static export, 107 Playwright tests; `pnpm audit` clean; no new dependencies                                                                                                                                                                        |

**Finding for BUILD_ORDER_10 (deployment):** Next.js 16 requests link-prefetch segment files as
`/<route>/__next.<segment>.__PAGE__.txt`, but the export writes them as `__next.<segment>/__PAGE__.txt`. The local
static test server returns 404 for those prefetches; navigation still works because Next falls back to the full
page payload. This predates BUILD_ORDER_05. Check the hosting configuration (or disable link prefetching) at deployment.

## BUILD_ORDER_06 — Technical writing

**Status:** accepted. No Writing design reference exists, so visual fidelity is **not
reference-verified**. All three articles are drafts with placeholder bodies awaiting the owner's content.

| Criterion                                       | Evidence                                                                                                                                                         |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog and article routes, statically exported | `pnpm build`: `/writing` plus three `/writing/<slug>` pages (`generateStaticParams`, `dynamicParams = false`); unknown slug 404 (`writing.spec.ts`)              |
| YAML metadata, Markdown bodies, one source each | `data/articles.yaml` (`articlesSchema`), `content/articles/<slug>.md` without frontmatter; `articles.test.ts`                                                    |
| Existing Markdown infrastructure reused         | `CaseStudyArticle` renamed `MarkdownArticle` (already generic); one shared Markdown reader and `ArticleLayout`; case study tests and pages unchanged in behavior |
| Markdown safety                                 | Raw HTML and images dropped; loader rejects unsafe links (`javascript:`, `http:`, `//`, dot segments) and images (`articles.test.ts`)                            |
| Draft status and release policy                 | "Draft" badge, draft notice, no invented dates; `pnpm content:release-check` exits 1 listing all 3 drafts and 20 article placeholder lines                       |
| Code blocks                                     | Focusable named regions that scroll sideways; a 400-character line causes no page overflow at 390 or 1440 px and scrolls with ArrowRight (`writing.spec.ts`)     |
| Desktop window and mobile scrolling             | Table-of-contents jump scrolls only main (711 px; header 0–65, footer 855–900 fixed); phone uses page scrolling; no horizontal overflow at 320–1920 px           |
| Overview containment unchanged                  | `overview-dashboard.spec.ts`: all six targets pass                                                                                                               |
| Quality suite                                   | `pnpm check`: 16 content files, 282 Vitest tests, static export, 124 Playwright tests; `pnpm audit` clean; no new dependencies                                   |

**Carried forward to BUILD_ORDER_09 (final QA), from BUILD_ORDER_05:** MP4/H.264 playback; Firefox and Safari
playback; GIF behavior in a real browser; reduced-motion behavior; synchronized captions for recordings with audio.
The static prefetch 404 finding stays with BUILD_ORDER_10.

## BUILD_ORDER_07 — Experience, résumé and contact

**Status:** accepted. No résumé or contact design reference exists, so visual fidelity is **not
reference-verified**. All professional content is placeholder until the owner supplies it; no PDF is configured.

| Criterion                                        | Evidence                                                                                                                                                                                                 |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Résumé and contact routes, statically exported   | `pnpm build`: `/resume`, `/contact`; scaffold component and copy removed                                                                                                                                 |
| One source for professional content              | Overview and résumé read the same `profile`, `experience` and `skills` records (`resume.test.ts`); contact reads `socials` and `profile`                                                                 |
| Experience dates and details                     | `YYYY-MM`/`present`/placeholder; end not before start; optional résumé details (`resume.test.ts`, `ExperienceDetails.test.tsx`)                                                                          |
| Education and certifications optional and honest | Empty lists hide sections; one placeholder education record; no certifications; https-only credential links                                                                                              |
| PDF only when a real file exists                 | Path rules and missing-file failure (`resume.test.ts`); no download link without a file (`ResumeDownload.test.tsx`, `resume-contact.spec.ts`)                                                            |
| **Actual download**                              | **Verified once, manually**: a synthetic test PDF downloaded through the real links on `/resume` (keyboard) and `/contact` (29,143 bytes, starts `%PDF-`). Fixture removed, profile restored (checksum). |
| Print                                            | `resume-contact.spec.ts`: header and footer hidden, main unclipped, white background, every position present; Chromium print-to-PDF produced a 2-page A4 document                                        |
| Contact destinations validated                   | Shared validator; `mailto:` now requires one plain address (`destinations.test.ts`); unset methods are text, not links (`ContactMethods.test.tsx`)                                                       |
| Desktop window and mobile scrolling              | Résumé scrolls inside main (564 px) with header 0–65 and footer 855–900 fixed; phones scroll the page; no horizontal overflow at 320–1920 px                                                             |
| Overview containment unchanged                   | `overview-dashboard.spec.ts`: all six targets pass                                                                                                                                                       |
| Quality suite                                    | `pnpm check`: 18 content files, 324 Vitest tests, static export, 138 Playwright tests; `pnpm audit` clean; no new dependencies                                                                           |

**Carried forward to BUILD_ORDER_09 (final QA):** MP4/H.264, Firefox and Safari playback; real-browser GIF behavior;
reduced motion; synchronized captions; the occasional copy-lint test timeout; final visual comparison against
references. To BUILD_ORDER_10: the static prefetch 404 requests.

## BUILD_ORDER_08 — Visual refinement, responsive polish and code organization

**Status:** accepted. Resolves the pre-BUILD_ORDER_08 audit findings V1–V11
(`docs/reviews/PRE_BUILD_ORDER_08_VISUAL_AUDIT.md`). No new features, dependencies or content claims.
Screenshots: `docs/screenshots/build-order-08/` (with before-and-after sheets).

| Criterion                    | Evidence                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| V1 Custom 404                | `src/app/not-found.tsx` with copy from `content/copy/errors.yaml`, inside the application shell; Return to Overview and Explore Case Studies. Unknown top-level, project, demo and article paths answer 404 with this page (`layout-refinement.spec.ts`); `out/404.html` exported with `noindex`. Production host behavior is not verified (BUILD_ORDER_10). |
| V2 Detail header spacing     | `--page-header-padding-end` on the case study, demonstration, article and résumé pages only; first block at most 48 px below the summary at 1440 px (test)                                                                                                                                                                                                   |
| V3 Case study workspace      | Facts, actions and media are the `ArticleLayout` introduction; the table of contents starts beside them on desktop and after them on phones (tests)                                                                                                                                                                                                          |
| V4 Demonstration workspace   | With a walkthrough: media about two thirds, details, case study link and walkthrough beside it from 1280 px; without one, a single column (tests)                                                                                                                                                                                                            |
| V5 Catalog grids             | `card-grid` mixin: three columns only for three or more cards; the project card arrow keeps its own column (tests at 390–1440 px)                                                                                                                                                                                                                            |
| V6 Contact                   | 1100 px cap removed; two equal columns of equal height (test)                                                                                                                                                                                                                                                                                                |
| V7 Résumé dates              | The period follows the role title (at most 24 px apart, test); print layout unchanged                                                                                                                                                                                                                                                                        |
| V8 "UTF-8"                   | Non-breaking hyphen (U+2011) in the article title; guideline in CONTRIBUTING; no CSS or script                                                                                                                                                                                                                                                               |
| V9 Mobile tab labels         | One line and aligned icons at 320, 375, 390 and 768 px; tabs at least 57 × 56 px; same text size; one `<nav>` (test)                                                                                                                                                                                                                                         |
| V10 Mobile footer            | 246 px → 198 px including its top margin at 390 px with placeholder links; desktop shell row unchanged (45 px)                                                                                                                                                                                                                                               |
| V11 Label styles             | `mixins.eyebrow` and `$letterSpacingEyebrow` for all six uppercase labels; StatusBadge stays the status style                                                                                                                                                                                                                                                |
| Code organization            | `schemas/` (7 modules + index) and `contentFiles.ts`, `markdown.ts`, `releaseChecks.ts`; public import paths kept; no cycles (`moduleOrganization.test.ts`, `import/no-cycle`); line-for-line move verified                                                                                                                                                  |
| Shared styles and components | `FactList`, PageHeader `backAction`, `stretched-link` and `card-grid` mixins, shared tone maps; e2e `helpers.ts` (`WCAG_TAGS`, `measureShell`)                                                                                                                                                                                                               |
| Shell and overview           | Desktop header 0–65 and footer 855–900 on all ten screens and while scrolled; all six overview containment tests pass                                                                                                                                                                                                                                        |
| Responsive and accessibility | No horizontal overflow on any public page at 320, 375, 390, 640, 768, 1024, 1280, 1366, 1440, 1536 and 1920 px; axe clean on every route and the 404                                                                                                                                                                                                         |
| Content safety               | 119 placeholders and 3 drafts remain; release check still fails as expected; private evidence test passes                                                                                                                                                                                                                                                    |
| Quality suite                | `pnpm check`: 19 content files, 337 Vitest tests, static export, 173 Playwright tests; `pnpm audit` clean; no new dependencies                                                                                                                                                                                                                               |

**Carried forward:** the BUILD_ORDER_07 items for BUILD_ORDER_09 and the static prefetch 404 requests for
BUILD_ORDER_10, unchanged.

## BUILD_ORDER_09 — Comprehensive quality assurance

**Status:** accepted. Full report: `docs/reviews/BUILD_ORDER_09_QA_REPORT.md`.
**Engineering verdict:** PASS. **Public release readiness:** not ready (owner content, real media, host verification).

| Criterion                  | Evidence                                                                                                                                                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Baseline verified          | 337 Vitest, 173 Playwright, 19 content files, 6 containment targets, 119 placeholders, 3 drafts, audit clean                                                                                                                         |
| Functional audit           | 15 routes, 15 internal destinations, fragments, filters, 13 anchors, navigation, history and 5 unknown paths pass in Chromium 159, Firefox 159 and WebKit 27.2                                                                       |
| Defects corrected          | QA-02 captions required for video with audio (`hasAudio`); QA-03 assets must be regular files inside `public/`, résumé must start with `%PDF-`; QA-04 GIF still hidden while the animation is open; QA-13 and QA-14 test reliability |
| Upstream defect documented | QA-01: Next.js 16.4.6 writes prefetch payloads under the wrong names on Windows builds; platform-aware test; build on Linux                                                                                                          |
| Media, captions, GIF       | Synthetic WebM and MP4 play, pause, keyboard, fallback and captions in Chromium, Chrome and Firefox; WebKit on Windows cannot load video (environment)                                                                               |
| PDF and print              | 6 of 6 keyboard downloads byte-identical in three engines; print layout correct in three engines; 9-page Chromium PDF with text on every page                                                                                        |
| Accessibility              | axe plus manual keyboard, focus, zoom, text size, reflow, targets and landmarks in Chromium and Firefox; no screen reader available                                                                                                  |
| Security and privacy       | Unsafe destinations, paths, media and Markdown rejected; export contains no private notes, fixtures or local paths                                                                                                                   |
| Release gate               | Rejects each kind of unresolved content (exit 1) and accepts a synthetic completed copy (exit 0)                                                                                                                                     |
| Quality suite              | `pnpm check`: 19 content files, 342 Vitest, 174 Playwright, exit 0; release check exit 1 as expected; `pnpm audit` clean; no dependency changes                                                                                      |

**For BUILD_ORDER_10:** the hosting checks in section 18 of the report (Linux build, 404 status, Range requests,
real Safari and devices, compression, release check in the deployment workflow).

## CONTENT_COMPLETION_02 — Content-independent testing and release safeguards

**Status:** complete, awaiting review. Engineering only: no professional content was replaced, verified or published.

| Criterion                 | Evidence                                                                                                                                                                                |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Failures reproduced       | Original suite on synthetic content in an isolated copy: 6 Vitest and 25 Playwright failures with completed content, and the same totals (partly different tests) with a focused launch |
| Content-independent tests | `pnpm check` passes with placeholder, completed and focused-launch content; three layout tests are skipped, with reasons, for the focused launch                                        |
| Controlled scenarios      | `contentScenarios.test.tsx` (real routes), `releaseCheck.test.ts` (the real script), and browser fixtures for the portrait, evidence links, card grids, last overview row and code      |
| Release safeguards        | Missing portrait, Markdown placeholders across lines and Markdown files without a record are rejected; existing rejections kept                                                         |
| Overview selections       | `overview` in `experience.yaml` (1–2) and `projects.yaml` (0–2); résumé and catalog still show every record                                                                             |
| Layout defects corrected  | With finished content, a tall photograph and public evidence links made the overview too tall at three of the six sizes; regression tests fail on the old styles                        |
| Content guidance          | `demos.yaml` comments, neutral demonstration and case study copy, and the required portrait                                                                                             |

## REVAMP_02 — V2 design system, application shell and Overview

**Status:** implemented on `design/portfolio-v2`, awaiting review (2026-12-02). Not committed. Report:
`docs/reviews/REVAMP_02_IMPLEMENTATION_REPORT.md`.

| Criterion            | Evidence                                                                                                                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gate 0               | All 19 V2 images present and inspected; measurements in `design-v2/DESIGN_SPEC.md` (section 1)                                                                                            |
| V2 tokens            | `_vars.scss` palette, radii, headline size, retired emerald tokens removed; every text pairing AA (`DESIGN_SYSTEM.md`, Contrast)                                                          |
| Shell                | Initials mark, centered links with cyan current underline, outlined contact action, five destinations, footer separators; window behavior unchanged (`application-window.spec.ts`)        |
| Overview composition | Open hero + open 2 × 2 metrics; sidebar (Core Skills, Experience) beside featured project and lower row; More Projects removed; catalog reachable (`page.test.tsx`, `responsive.spec.ts`) |
| Containment          | Six targets fit with placeholder, completed and focused-launch content (`overview-dashboard.spec.ts` run against each); 1366 × 768 scrolls inside main                                    |
| Lower row            | 0, 1 and 2 supporting projects leave no gap (browser test) and no empty card (scenario tests)                                                                                             |
| Headline highlight   | Optional `headlineHighlight`, validated against the headline; h1 name unchanged (scenario and release-check tests)                                                                        |
| Technology logos     | Optional `skills.yaml` `logos`; missing, unsafe, non-SVG, unknown-skill, placeholder-skill and invalid-name logos rejected with actionable messages; text fallback; local only            |
| Logo licensing       | Sources, licenses and brand rules in `design-v2/TECHNOLOGY_LOGOS.md`; no logo committed                                                                                                   |
| Regression           | `pnpm check` exit 0 (424 Vitest, 189 Playwright); release check unchanged (119 placeholders, 3 drafts); `pnpm audit` unchanged (1 critical, cross-spawn)                                  |
| Content restored     | All 25 content files match their checksums after the fixture builds; `public/` absent; export contains no fixture                                                                         |

## REVAMP_02.1 — Targeted Overview visual refinement

**Status:** implemented, awaiting review (2026-12-02). Report: `docs/reviews/REVAMP_02_1_REPORT.md`.

| Criterion        | Evidence                                                                                                                    |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Content width    | 91.0 % from 1280 to 1680 px, 1640 px cap (85.4 % at 1920); header, main and footer edges identical at every size (measured) |
| Featured surface | Opaque surface under a faint tint; the border gradient no longer shows through                                              |
| Core Skills      | Aligned logo + name grid (2 columns at 1440, 3 where wider), no pills; validation, fallback and licensing unchanged         |
| Project icons    | Optional `icon` per project (fixed set), decorative inside the h3; catalog unchanged; invalid icon rejected                 |
| Evidence badge   | Accessible name, visible focus, 44 px target, label shown on keyboard focus and hover (browser test)                        |
| Containment      | Six targets fit with placeholder, completed and focused-launch content                                                      |
| Regression       | `pnpm check` exit 0; release check and audit unchanged; content restored by checksum                                        |

## Later phases

Each phase adds its own section when it is authorized. The criteria that apply to every screen:

- Works at 320–1920 px with no horizontal page overflow.
- Keyboard reachable in a logical order, with visible focus and a logical heading hierarchy.
- No axe violations at WCAG 2.2 A/AA, plus a manual check.
- All copy comes from YAML or Markdown, and all styling comes from SCSS that uses the tokens.
- Has a shareable URL and is generated statically.
- Lighthouse mobile performance is at least 95, measured on the production export with the configuration recorded (BUILD_ORDER_09).

## REVAMP_03 — Secondary screens (V2)

**Status:** accepted by the owner. Report: `docs/reviews/REVAMP_03_REPORT.md`.

| Criterion                   | Evidence                                                                                                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared introduction         | Every secondary page shows its section label from content above the h1 (`PageHeader sectionLabel`)                                                                         |
| Case study media            | Confirmed previews, else illustration, else placeholder; unconfirmed previews never shown (`contentScenarios.test.tsx`)                                                    |
| Case study and article rail | Facts card above the table of contents, beside the reading column at 1440 px, contents in the first window; facts before contents on a phone (`layout-refinement.spec.ts`) |
| Demonstration workspace     | Media first and about two thirds beside the details from 1280 px; stacked on a phone (`layout-refinement.spec.ts`)                                                         |
| No horizontal overflow      | Every route at 390 and 320 px (`responsive.spec.ts`, screenshot review)                                                                                                    |
| Overview unchanged          | Revised containment (four sizes fit, 1536 × 864 / 1440 × 900 / 1366 × 768 scroll) passes; Overview pixels unchanged                                                        |
| Content integrity           | Owner YAML/Markdown byte-identical apart from new interface labels; no invented facts or assets                                                                            |

## REVAMP_04 — Technology logos and final responsive refinement

**Status:** accepted by the owner. Report: `docs/reviews/REVAMP_04_REPORT.md`.

| Criterion              | Evidence                                                                                                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One logo configuration | `skills.yaml` `logos` feeds both Core Skills and Technical skills through `withLogo` and `TechnologyName`; the same file for the same skill (`media-and-logos.spec.ts`) |
| Only permitted logos   | Ten official files whose terms allow this use; every omission has a recorded reason (`design-v2/TECHNOLOGY_LOGOS.md`)                                                   |
| Required notices       | `logoCredits` shown under the résumé skills; footer "Logo credits" link (`media-and-logos.spec.ts`)                                                                     |
| Safe, local SVGs       | Loader check (`svgSafety.test.ts`, `releaseCheck.test.ts`, including résumé-only skills); no request leaves the site (`media-and-logos.spec.ts`)                        |
| Text fallback          | Unconfigured skills show the name and an alignment dot (`SkillGroups.test.tsx`, `contentScenarios.test.tsx`)                                                            |
| Print                  | Every skill name prints; logos and credits do not (`media-and-logos.spec.ts`)                                                                                           |
| Valid synthetic media  | The synthetic poster is a real PNG; every image and poster on every route decodes (`media-and-logos.spec.ts`, proven to fail with the old text file)                    |
| Overview containment   | Unchanged: four sizes fit, 1536 × 864 / 1440 × 900 / 1366 × 768 scroll (`overview-dashboard.spec.ts`)                                                                   |

## REVAMP_05 — Final engineering QA, security and release readiness

**Status:** accepted. Report: `docs/reviews/REVAMP_05_REPORT.md`.

| Criterion                | Evidence                                                                                                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No known vulnerabilities | `pnpm audit` clean; lockfile-only change (cross-spawn 7.1.2, minimatch 11.0.10) within existing ranges and `minimumReleaseAge` (`docs/DEPENDENCIES.md`)          |
| Other browsers           | `pnpm test:e2e:browsers` (Firefox, WebKit, WebKit phone) passes with owner content and both synthetic scenarios; documented WebKit keyboard skips (`helpers.ts`) |
| Prefetch payloads        | A Linux build names them correctly and the prefetch test passes; the Windows expected failure stays (QA-01)                                                      |
| Real media               | Synthetic MP4 + WebM, captions, GIF and still play, pause, seek and decode in all three engines (`media-playback.spec.ts`, `tests/fixtures/media/`)              |
| Range requests           | The preview server answers 206/416 like a static host (`static-export-server.spec.ts`)                                                                           |
| Accessibility            | axe on every route in three engines; keyboard walk, headings, focus, reduced motion and 200% text checked (report §9)                                            |
| Logo licenses            | Full MIT and CC BY notices in `public/images/technologies/LICENSES.txt`; a test keeps it complete (`resume.test.ts`)                                             |
| Production export        | No secrets, local paths, fixtures, private notes, source maps or development routes (report §12)                                                                 |
| Release gate             | Still strict: 59 placeholders and 3 drafts reported, unchanged                                                                                                   |

## REVAMP_05.1 — Final performance and release safeguards

**Status:** implemented, awaiting review (2026-12-10). Report: `docs/reviews/REVAMP_05_1_REPORT.md`.

| Criterion                | Evidence                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Font-loading shift ≤ 0.1 | Overview lab CLS 0.2085 → 0.0018 at 1440 × 900 (cold cache, throttled and 10 Mbps); worst of 84 route/viewport/network cases 0.2085 → 0.0214, none worse |
| Geist and design kept    | Same Geist file, preload and `font-display: swap`; 54 of 54 page/viewport screenshots pixel-identical once Geist loads                                   |
| Fallback stays matched   | `font-fallback.spec.ts`: each weight's fallback within 2% of Geist's width, in Chromium, Firefox and WebKit (WebKit medium weight excepted, documented)  |
| CI dependency audit      | "Dependency audit" job runs `pnpm audit`, fails on any advisory; read-only permissions, pinned actions, no install, no new services                      |
| No content change        | `content/` and `public/` byte-identical to the phase start (37 files); release check unchanged (59 placeholders, 3 drafts)                               |

## FINAL_REFINEMENT_01 — Complete technology logo coverage

**Status:** implemented, awaiting review (2026-12-14). Report: `docs/reviews/FINAL_REFINEMENT_01_REPORT.md`.

| Criterion                      | Evidence                                                                                                                                                  |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every skill has a visual       | 33 of 33 skills (17 logos, 16 neutral icons); 6 of 6 Core Skills have logos. `resume.test.ts` fails if a configured skill has neither                     |
| Logos researched and permitted | Each owner's terms re-read; copyright and trademark recorded separately per logo (`TECHNOLOGY_LOGOS.md`); link and ™ requirements enforced by tests       |
| No imitations                  | Logos are unmodified official files; icons are generic Lucide symbols in one token color (`resume.test.ts`), described as such in the credits             |
| Shared configuration           | One `skills.yaml` entry per skill, one loader, one `TechnologyName`; Overview and résumé visuals equal (`resume.test.ts`, `media-and-logos.spec.ts`)      |
| Safety and locality            | SVG check covers icons; leading comments allowed without weakening it (`svgSafety.test.ts`); every image is local and decodes (`media-and-logos.spec.ts`) |
| No unintended change           | 7 other routes pixel-identical at 6 viewports; Core Skills card the same size; skill lists the same height; only the credits block grew                   |
| Fit and print                  | No overflow at 320 and 390 px in five browser projects; containment specs pass; print shows names only                                                    |
| Release gate                   | Still strict: 59 placeholders and 3 drafts, unchanged                                                                                                     |

## REVAMP_06 — Résumé skills expansion and section reorganization

**Status:** implemented, awaiting review (2026-12-15). Report: `docs/reviews/REVAMP_06_REPORT.md`.

| Criterion            | Evidence                                                                                                                                                                                           |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Section placement    | Left: Experience, Education, Certifications, Selected projects; right: Technical skills, Additional technical skills, logo credits (`resume-contact.spec.ts`, 1920 × 1080, 1536 × 864, 1440 × 900) |
| One reading order    | Source order equals visual order on phones (390, 320) and on paper; no CSS reordering (`resume-contact.spec.ts`)                                                                                   |
| Skills expanded      | 64 technical skills in six groups (five kept, Artificial intelligence & LLMs added), 62 additional skills in seven groups, from `skills.yaml`                                                      |
| No duplicates        | A skill appears once across both sections, ignoring capitals and spacing; group ids unique (`resume.test.ts`)                                                                                      |
| Visuals and licenses | Every technical skill has a logo (27) or neutral icon (37); every logo is in `LICENSES.txt`; linked logos link home (`resume.test.ts`)                                                             |
| Compact credits      | One-sentence summary; all notices in a native disclosure on the page, reached from the footer; keyboard operable (`media-and-logos.spec.ts`)                                                       |
| Design unchanged     | Same tokens, type, headings and grid; Overview byte-identical at nine sizes; no new dependencies                                                                                                   |
| Print                | Qualifications, then both skill sections, all names readable; logos and credits left out                                                                                                           |
| Release gate         | Still strict: 59 placeholders and 3 drafts, unchanged                                                                                                                                              |

## REVAMP_07 — Résumé redesign and interactive skills

**Status:** implemented, awaiting review (2026-12-16). Report: `docs/reviews/REVAMP_07_REPORT.md`.

| Criterion            | Evidence                                                                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout               | Document 7 / 10 and sidebar 3 / 10 from 1280 px (ratio 0.700 measured at 10 sizes); cards side by side 1024–1279; stacked below (`resume-contact.spec.ts`, viewport matrix) |
| One document surface | Experience, education, certifications and projects in one card with hairlines; no card per position                                                                         |
| Category browsers    | One category at a time in both cards; defaults Core stack and Frontend UI from YAML; independent state; empty categories hidden (`contentScenarios.test.tsx`)               |
| Accessibility        | Vertical tabs with ArrowUp/Down, Home, End and roving focus; labelled select below 600 px; one control exposed at a time; axe passes in three engines                       |
| Inventory preserved  | All 64 REVAMP_06 technologies kept (67 with 3 moved in); all 62 additional skills kept as practice titles, tags or technologies; mapping in the report                      |
| Content integrity    | Practice descriptions restate `experience.yaml` only; others title-only and listed for owner review; no new placeholders                                                    |
| Print                | Every populated category of both cards prints once (Core stack omitted as a repeat); controls and credits hidden; 4 Letter pages                                            |
| No unintended change | Overview byte-identical at 12 sizes; no new dependencies                                                                                                                    |
| Release gate         | Still strict: 59 placeholders and 3 drafts, unchanged                                                                                                                       |

Note (REVAMP_07.1): the "4 Letter pages" PDF above was captured with screen media, and the print styles also
had defects (fading panels, dark page canvas, skip link, blank first-page space). Both are corrected below.

## REVAMP_07.1 — Approved "All topics" Engineering practices and print verification

**Status:** visual design accepted after independent review (2026-12-17); keyboard correction REVAMP_07.2 applied (below). Report: `docs/reviews/REVAMP_07_1_REPORT.md`.

| Criterion           | Evidence                                                                                                                                                                                                                                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Eight direct topics | Two rows of four `aria-pressed` buttons (Highlights, Frontend, Architecture, Testing / DevOps, AI, Analytics, Team) in a labelled group; Highlights first; one activation each; ids drive logic (`practice-topics.spec.ts`, `TopicSwitcher.test.tsx`)                                                          |
| Stability           | Card, all eight buttons, row boxes, dividers and text starts move ≤ 1 CSS px across every topic and back to Highlights at 390, 768, 1024, 1280 and 1440 px; also with injected longest copy, 200 % text and touch; scroll unchanged; Technical skills untouched (`practice-topics.spec.ts`, geometry attached) |
| Accessibility       | Inactive topics `visibility: hidden` + `inert` + `aria-hidden` (absent from the accessibility tree); named region; Left/Right, Up/Down by row, Home, End, Tab, Enter, Space; reduced motion removes transitions; axe passes                                                                                    |
| Content             | All 26 practice records presented once in a category topic; Highlights only reuses records and their wording; validated in the schema (`resume.test.ts`)                                                                                                                                                       |
| Technical skills    | Tab roles only with the tab list; a named region with the select; focus follows a layout change; 14 px labels at 1280 and 1366 px without clipping                                                                                                                                                             |
| Résumé introduction | Actions beside the introduction from 1024 px; no unavailable-PDF note on `/resume` (contact keeps it); "Jump to" links below 1024 px, not printed; direct hash loads work                                                                                                                                      |
| Print               | Real Chromium Letter PDFs from the export with print media (`pnpm qa:resume-print`): white paper, 67 / 67 technologies once, 26 / 26 practices with descriptions and tags, no Highlights, controls, chrome, credits or logos; identical text after changing both selections                                    |
| Release gate        | Still strict: 59 placeholders and 3 drafts, unchanged                                                                                                                                                                                                                                                          |

## REVAMP_07.2 — Topic keyboard correction

**Status:** corrected (2026-12-17). Report: `docs/reviews/REVAMP_07_2_REPORT.md`. No visual change.

| Criterion            | Evidence                                                                                                                                                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keys move from focus | The arrow keys, Home and End move from the focused topic button, which may differ from the selected one after Tab or Shift+Tab; the reached button is focused and selected (`TopicSwitcher.test.tsx`)                   |
| Regression first     | Tab → ArrowRight, Shift+Tab → ArrowLeft, ArrowDown and ArrowUp from an unselected button, wraparound and two columns failed before the fix and pass after it, in jsdom and in three engines (`practice-topics.spec.ts`) |
| Unchanged behaviour  | Enter and Space stay native; Home, End, four and two columns and wraparound use the existing `gridKeyboard` helper; `selectedId` alone decides the shown topic; no new state, hook or DOM measurement                   |
| No visual change     | Résumé, Overview and contact screenshots byte-identical before and after the correction; topic geometry stability unchanged                                                                                             |

# REVAMP_02 — Implementation report

V2 design system, application shell and Overview. Branch `design/portfolio-v2`, based on `d103f98 chore: init commit`
(`main` untouched). Nothing committed, pushed, merged or deployed. REVAMP_03 not started. Date: 2026-12-02.

## 1. Baseline (measured before any change)

| Step                         | Result                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------ |
| Vitest                       | 400 / 400 passed (43 files)                                                          |
| Playwright                   | 189 / 189 passed (the documented Windows prefetch failure did not occur in this run) |
| Lint, Stylelint, typecheck   | exit 0                                                                               |
| Build (static export)        | exit 0                                                                               |
| Prettier                     | exit 1: only the owner's new `docs/references/v2/README.md` (one missing blank line)  |
| `pnpm content:release-check` | exit 1: 119 placeholders, 3 draft articles                                           |
| `pnpm audit`                 | exit 1: 1 critical (`cross-spawn`, GHSA-ghv9-86vm-4v8m)                              |

## 2. Reference inspection (Gate 0)

All 19 images in `docs/references/v2/` were opened: desktop and mobile Overview, plus the projects and
résumé/contact/404 boards for the shared language. Desktop Overview 1672 × 941. Measured proportions and their
implementation: `docs/design-v2/DESIGN_SPEC.md`, section 1 (content about 91 % wide; hero 68 / metrics 32; portrait
about 22.5 %, landscape about 1.48 : 1; sidebar about 27 %; featured text and illustration about 46 : 54; three equal
lower cards; 14–16 px radii; header about 65 px).

## 3. Tokens and typography

Palette as briefed (navy `#0B121C`, surfaces `#141E29` / `#1D2834`, cyan `#2BE9E8`, violet `#AD89E8`, border `#344350`,
text `#F1F3F5` / `#B8C4D0` / `#8898A8`, success `#5ED48A`) plus `$subBorder #243240`, `$borderHover #4A5D6E`,
`$cyanHover #7FF2F1`, `$textOnPrimary #06222A`. Every text pairing passes AA (lowest: muted on elevated, 5.05 : 1);
the table is in `DESIGN_SYSTEM.md`. Radii 14 / 16; pill actions. Geist retained; new `$fontSizeHeadline` 2.25rem,
`$lineHeightDisplay`, `$letterSpacingTight`, `$technologyLogoSize`. Ten V1 tokens removed (emerald, mint, forest, glow
and gradient tokens), no parallel palette.

## 4. Shared components

`Button` (pills, solid cyan primary, neutral outlined secondary, new `accent` cyan outline), `Card` (new `tinted`
variant, V2 featured gradient edge), `Tag` (sans-serif), `SectionHeading` (`--section-heading-size`,
`--section-heading-icon-color`), new `visually-hidden` mixin. Eleven secondary-page stylesheets received token-only
migrations (`$mint`/`$emerald`/`$emeraldOverlay` → `$cyan`/`$cyanOverlay`/`$success`/`$textSecondary` by meaning).

## 5. Shell

Header: initials mark derived from the profile name (`src/lib/initials.ts`, brackets such as pronouns ignored),
hairline divider, name and title; centered text links with cyan current text and underline; outlined "Let's talk".
Mobile: same five-tab bar, cyan current tab with a top bar, safe-area padding unchanged. Footer: name left, links right
with separators; envelope icon for `mailto:`. Application-window behavior unchanged.

## 6. Overview

Open hero (landscape portrait placeholder, availability eyebrow with rule, h1 with optional highlight, "Explore my
work" + "View résumé"), open 2 × 2 metrics with rules and check badges, sidebar (Core Skills with action in the heading
row, Experience growing to the column height with its action at the bottom), main column (featured project with the
honest illustration and a text demo link; lower row of 0–2 supporting projects plus the violet philosophy card).
More Projects removed; the hero action and the Case Studies item reach the catalog. Three spacing tiers; from 1280 px
the composition is centered vertically in the window.

## 7. Technology logos

Optional `logos` in `skills.yaml` (keyed by exact skill name; placeholder skills rejected). The loader validates
`public/images/technologies/<name>.svg`: present, ≤ 32 KB, starts with `<svg>`, no script, foreignObject, embedded or
linked elements, event handlers, external `href`/`src`/`url()`, `@import`, `javascript:` or DOCTYPE/ENTITY. Rendered as
local decorative `<img alt="">`; text-only fallback. Sources (Simple Icons 16.39.0, CC0 project; Rust icon CC BY-SA 4.0)
and each brand's rules are in `docs/design-v2/TECHNOLOGY_LOGOS.md`. Because React and Docker do not grant logo use
without permission, PostgreSQL forbids presenting its mark with other logos, Python forbids recoloring, and Next.js
and Docker require attribution statements, **no logo is committed**; the owner adds them when skills are real.
Demonstrated with the real artwork in temporary fixture builds only (`core-skills-logos-*.png`).

## 8. Mobile

Natural scrolling; hero portrait beside the text, actions stacking when both labels do not fit; metrics 2 × 2;
wrapping skill pills; readable experience; illustration full width; supporting cards stacked (side by side at
768 px); philosophy full width. No information hidden, no text reduced.

## 9. Reuse

No component replaced. New: `src/lib/initials.ts` (pure function, tests). Small variants: `ProjectMetrics framed`,
`Card tinted`, `Button accent`, `DemoLink variant`. `BentoGrid` is no longer used by the Overview (measured
proportions are not 12-column multiples) and remains for the development preview.

## 10. Modified files

`src/`: 45 modified (43 application files, 2 colocated tests), 2 new (`src/lib/initials.ts`, `initials.test.ts`);
`tests/`: 4 modified. Content: `copy/overview.yaml`
(secondaryAction, Core Skills copy, moreProjects removed), `data/profile.yaml` and `data/skills.yaml` (comments only).
Tests: `page.test.tsx`, `contentScenarios.test.tsx`, `completedContent.ts`, `releaseCheck.test.ts`,
`overview-dashboard.spec.ts`, `responsive.spec.ts`. Docs: `ACCEPTANCE_CRITERIA`, `BUILD_ORDER`, `COMPONENT_INVENTORY`,
`DESIGN_SYSTEM`, `OWNER_CONTENT_GUIDE`, `PRODUCT_REQUIREMENTS`, `references/README`, `.cursor/rules/project-scope.mdc`,
`design-v2/*` (incl. new `TECHNOLOGY_LOGOS.md`); `references/v2/README.md` received one blank line from Prettier
(no wording change). Verbatim sources: `REVAMP_02_SOURCE_REVIEW.md`.

## 11. Intentional deviations

See `DESIGN_SPEC.md`, section 6: navigation items and contact copy from content; availability eyebrow; portrait
placeholder; YAML content only; honest illustration; no per-project icons; check badge instead of a text badge;
compact footer; no GitHub or LinkedIn brand icons; logos supported but not shipped.

## 12. Containment (production export; content height vs. space in `main`, CSS px)

| Viewport    | Placeholder content | Completed content | Focused launch  |
| ----------- | ------------------- | ----------------- | --------------- |
| 2560 × 1440 | 807 / 1314          | 817 / 1314        | 738 / 1314      |
| 1920 × 1080 | 807 / 954           | 817 / 954         | 738 / 954       |
| 1680 × 1050 | 807 / 924           | 817 / 924         | 738 / 924       |
| 1600 × 900  | 707 / 774           | 701 / 774         | 630 / 774       |
| 1536 × 864  | 707 / 738           | 701 / 738         | 630 / 738       |
| 1440 × 900  | 746 / 774           | 701 / 774         | 630 / 774       |
| 1366 × 768  | 770 / 642, scrolls  | 743 / 642, scrolls | 672 / 642, scrolls |

`main` never scrolls at the six targets (scrollHeight = clientHeight). The smallest margin is 28 px (placeholder
content at 1440 × 900).

## 13. Content scenarios

| Scenario                 | How                                                                                                                                  | Result                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| A. Placeholder content   | Repository content                                                                                                                   | `pnpm check` exit 0; screenshots in `revamp-02/`                                                                                   |
| B. Completed content     | `createCompletedContent()` (portrait, 8 representative technologies with logos + 1 without, verified evidence links, 4 positions, 5 projects, highlight) built as a temporary export with real logo artwork | Validation passes; Overview, responsive specs 55 / 55; 8 logos served locally as `image/svg+xml`; no external requests |
| C. Focused launch        | `createFocusedLaunchContent()` (1 project, 0 supporting, 1 metric, 1 position)                                                         | Validation passes; specs 55 / 55; philosophy fills the lower row                                                                    |

Unit and integration coverage added: logos shown and local, text-only without logos, long names, highlight on and off,
eight invalid-content cases (missing, script, linked image, non-SVG, unknown skill, placeholder skill, invalid name,
highlight not in headline), initials.

## 14. Automated results (final)

| Step                         | Result                                                          |
| ---------------------------- | --------------------------------------------------------------- |
| `pnpm check`                 | **exit 0**: Vitest 424 / 424 (44 files); Playwright 189 / 189   |
| `pnpm content:release-check` | exit 1 (expected): 119 placeholders, 3 draft articles           |
| `pnpm audit`                 | exit 1 (unchanged): 1 critical, `cross-spawn`                   |

Test changes: More Projects assertions replaced with catalog-access checks; the last-row test now checks the V2 lower
row inside the main column; the V1 "reference rows" test now checks the V2 composition; the injected evidence link in
the touch-target test mirrors the V2 badge markup (same ≥ 44 px and ≤ 8 px assertions); one scenario removes the
highlight when it makes the headline a placeholder. No threshold was loosened, no test removed.

## 15. Accessibility (target WCAG 2.2 AA)

axe (WCAG 2.2 A/AA rules) passes on every route. Manual checks on the export: one h1, card h2s, role and project
h3s; keyboard order follows reading order with a visible 2 px cyan focus outline on every stop; the logo images are
decorative and the name is announced once; the verified badge has its label as accessible name; color never carries
meaning alone (status text, `aria-current`, badge shape); touch targets 44 px; tab-bar clearance and 320 px reflow
covered by existing tests. Not a full conformance claim: no screen-reader session was run in this phase.

## 16. Static export

100 files; no fixture, synthetic asset, `public/images/technologies/`, raw placeholder or `evidenceNote`; no external
`src`/`href`/`url()`. Private-evidence and static-server specs pass.

## 17. Release check and audit

See section 14. Placeholders and drafts remain release blockers; the `cross-spawn` advisory remains a separate task.
No dependency, global tool or release-age policy was changed.

## 18. Content restoration

Checksums of all 25 content files were taken before the change and again after the intentional edits (three
files). The fixture builds moved `content/` aside (never deleted), and after each build it was moved back. All 25
files match the checkpoint; `public/` does not exist; the final export was rebuilt from the real content.

## 19. Evidence

Screenshots (git-ignored, local): `docs/screenshots/revamp-02/` (placeholder content), `completed-content/`,
`focused-launch/`, `core-skills-logos-1536.png`, `core-skills-logos-390.png`, `comparisons/` (reference vs.
implementation, desktop and mobile). Package: `docs/reviews/REVAMP_02_REVIEW.zip`.

## 20. Limitations and verdict

- Fidelity is measured in proportions, not pixels: the reference is a generated 1672 px image with illustrative
  content, and the implementation runs placeholder content.
- Portrait, metrics, logos and footer links stay placeholders or text until the owner supplies genuine content.
- Containment margins are 28–37 px at 1440 × 900 and 1536 × 864 with today's text; much longer real text can still
  exceed them, which the tests will report.
- Secondary pages use the new tokens but keep V1 layouts until REVAMP_03.
- Browser coverage this phase: Chromium (Playwright) only.

**Verdict:** the V2 composition is implemented, technology logos are supported and validated, all existing meaningful
tests pass, desktop containment holds in all three content scenarios, and visual evidence is ready for owner review.

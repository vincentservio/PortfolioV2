# REVAMP_04 — Technology logos, final visual and responsive refinement: report

Branch `update-clipboard` (on `436cb38`, which contains the accepted REVAMP_03 work). Not committed, pushed, merged
or deployed. REVAMP_05 not started. ScriptBoard not touched. No redesign of approved screens.

## 1. Baseline (before any change)

`pnpm check` exit 0: Vitest 474 / 474; Playwright 199 passed, 2 skipped (lightbox tests: no real screenshot), the
known Windows prefetch expected failure annotated. Matches the reported baseline. Checksums of the 26 files in
`content/` and `public/` recorded first. The repository was found on `update-clipboard` with a clean tree (the owner
had committed the REVAMP_03 work as `update clipboard`); work continued there without switching branches.

## 2. Technologies in the owner's skills configuration

`content/data/skills.yaml`, five groups, 34 skills, unchanged in names, groups and order:

- **Programming languages:** JavaScript (ES6+), TypeScript, Python, SQL, HTML5, CSS
- **Frontend technologies:** React, Next.js, Redux, Tailwind CSS, GraphQL, Storybook
- **Backend and API development:** Node.js, Ruby on Rails, FastAPI, LLM APIs, REST APIs, PostgreSQL, OAuth 2.0
- **Cloud and development tools:** AWS (S3, EC2, Lambda), Docker, Infrastructure as Code (IaC), Buildkite, Git,
  GitHub Actions
- **Testing, analytics and observability:** Jest, React Testing Library, Cypress, Postman, Datadog, Amplitude,
  Web Vitals, WCAG

Overview selection, unchanged: TypeScript, React, Next.js, Node.js, Python, GraphQL.

## 3. Logos added (10)

JavaScript (ES6+), TypeScript, HTML5, Next.js, Redux, Tailwind CSS, Storybook, FastAPI, Git and Buildkite. On the
Overview that means TypeScript and Next.js; the other four Overview skills are text-only for the reasons in §5.

## 4. Sources, licensing and attribution

Every file is an unmodified official download, inspected before use (one drawing; no scripts, links or remote
references), 0.4–3.3 KB, total 13.9 KB. Details, URLs and SHA-256 in `docs/design-v2/TECHNOLOGY_LOGOS.md`.

| Logo | Source | Terms relied on | Notice |
| --- | --- | --- | --- |
| JavaScript | `voodootikigod/logo.js` | MIT | credit line (and MIT notice inside the file) |
| TypeScript | typescriptlang.org branding zip | allowed; no modification, no endorsement | general trademark line |
| HTML5 | w3.org HTML5 badge | CC BY 3.0 | **required** credit line |
| Next.js | vercel.com brand assets, white symbol for dark backgrounds | "truthfully describe"; do not modify | **required** Vercel statement, verbatim |
| Redux | `reduxjs/redux/logo` | CC0 | courtesy credit |
| Tailwind CSS | tailwindcss.com/brand mark | no implied affiliation | general trademark line |
| Storybook | `storybookjs/brand` default icon | MIT, "feel free to use … websites" | credit line |
| FastAPI | `fastapi/fastapi` white icon | MIT | credit line |
| Git | git-scm.com orange icon | CC BY 3.0, Jason Long | **required** credit line |
| Buildkite | buildkite.com/brand-assets mark | mark offered for small spaces; do not alter | general trademark line |

The notices live in `skills.yaml` `logoCredits`, render under the résumé's Technical skills, and are linked from
a new "Logo credits" footer link on every page. Next.js, Tailwind CSS and Buildkite do not name portfolios
explicitly; this is recorded as an owner judgement call with a one-line way to remove each.

## 5. Logos omitted, with reasons

React (Meta: name yes, logo no without permission); Python (™ must always accompany the logo, and the suggested
statement claims permission); Node.js and Jest (OpenJS: no logos on websites promoting your services without
written permission); GraphQL (LF Projects: same rule); PostgreSQL (marks "should not be presented with other
trademarks or logos"); Docker (authorization required); AWS ("plain text only (no logos)"); GitHub Actions (prior
written permission); Postman (approval request); Amplitude ("check with Amplitude" first); Cypress and Datadog
(press kits without a usage grant); CSS (40 px minimum size); Ruby on Rails (wordmark only, no official small SVG);
React Testing Library (no license found); SQL, LLM APIs, REST APIs, OAuth 2.0, IaC, Web Vitals, WCAG (no single
brand logo). All keep the text-only fallback.

## 6. Shared configuration and components

- One map (`logos`) and one loader function (`withLogo`) give each skill its logo for both
  `getOverviewSkills` (Overview) and the new `getSkillGroups` result (résumé groups of `{ name, logoSrc }`).
  `getLogoCredits` reads the notices.
- One small presentational component, `ui/TechnologyName` (logo + name, the dot fallback, print rules), is used
  by `TechStack` and `SkillGroups`. No duplicate logo system.
- The release check now validates logos through `getSkillGroups`, so a broken logo for a résumé-only skill is
  caught too (new `releaseCheck.test.ts` case).
- **Validator bug fixed:** the "reference to another file" rule rejected `href="#id"`, a reference inside the
  same file (the official Storybook icon uses one), because the optional quote let the lookahead pass by
  backtracking. The patterns now look ahead past the quote. External `href`, `src` and `url()` references are
  still rejected (new `svgSafety.test.ts`: 5 accepted, 9 rejected cases).

## 7. Core Skills (Overview)

Unchanged grid (columns of at least 7rem: two in the 1440 px sidebar), card position and size. Logos are 20 px,
left of the name; text-only names keep the centered dot in the same slot. Every item is exactly 20 px tall with
owner content (two logos) and with the synthetic completed scenario (nine skills, eight logos): no wrapping and no
vertical growth. Overview `main` measures 868 / 790 at 1440 × 900, exactly as before.

## 8. Technical skills (résumé)

The group headings, groups and order are the owner's. Each group is now aligned columns of at least 9rem: two in
the side column, two on phones, one at 320 px. These replace wrapped pills. "Infrastructure as Code (IaC)" wraps
naturally inside its cell. Logos, credits and dots are hidden on paper, and every name prints in columns
(`resume-print.pdf`, print preview). Employment history and other content are untouched.

## 9. Responsive defects found and corrected

A scan of every exported page at ten sizes checked for overflow, escaping elements, targets, wrapping, tab-bar
clearance, images, unscrollable code and tables, and focus. The sizes were 320 × 700, 390 × 844, 768 × 1024,
1024 × 768, 1280 × 800, 1366 × 768, 1440 × 900, 1536 × 864, 1920 × 1080 and 2560 × 1440. It ran with owner
content and both synthetic scenarios.

- **No** horizontal overflow, escaping elements, broken images (after the fixture fix), unscrollable code
  blocks or tables, or missing focus indicators (first 12 tab stops at 1440 px) on any route.
- **Fixed:** the header home link (initials + name) was 36–38 px tall on phones; now at least 44 px (the header
  row was already taller, so nothing moved).
- **Fixed:** the showcase "Watch this feature" link was 18 px tall at every size (below the WCAG 2.2 24 px
  minimum); now 44 px. On desktop the screenshot frame gives up the height; the card size is unchanged.
- **Not defects:**
  - Card titles (24–26 px) are stretched links covering the whole card.
  - The skip link is 40 px and only appears on keyboard focus.
  - The "content under the tab bar" hits on the Overview are the decorative, `aria-hidden` particle canvas behind
    the page.
- No other demonstrated issue was found, so nothing else was changed.

## 10. Synthetic media fixture

`synthetic-poster.png` was the text "synthetic image bytes". It is now a real 160 × 90 PNG, a slate frame with a
blue band, plainly synthetic. It's embedded in `tests/fixtures/completedContent.ts`, whose `files` now accept bytes.

New `media-and-logos.spec.ts` decodes every `<img>` and video poster on every route. **Proven to catch the
defect:** with the old text poster it fails on `/demos` and `/demos/signal-kit-recording`; with the PNG it passes.
`FeatureShowcase` and `MediaLightbox` are unchanged; their tests pass. The synthetic `.webm` is still a text
stand-in, because no test plays it.

## 11. Desktop containment

All revised containment tests pass:
- **Fit with no scrolling:** 2560 × 1440, 1920 × 1080, 1680 × 1050 and 1600 × 900.
- **Scroll inside `main`:** 1536 × 864, 1440 × 900 and 1366 × 768.

With owner content, `main` measures 868 / 790 at 1440 × 900 and 970 / 970 at 1920 × 1080. With the completed
scenario at 1440 × 900 it is 790 / 790. Secondary desktop pages scroll inside `main`, and phones scroll the
document.

## 12. Accessibility

- **Logos:** decorative `alt=""` beside the visible name. Each list item's text is exactly the skill name.
- **Footer link:** "Logo credits" is a named, 44 px link.
- **Credits heading:** an h3 under the Technical skills h2.
- **axe:** WCAG 2.2 A/AA passes on every route in all three content sets.
- **Keyboard:** focus visible on the first tab stops of every route.
- **Contrast:** the Redux logo's own purple has low contrast on the dark background. It's decorative and used
  unmodified, as its guidelines ask.
- **Screen readers:** no session was run.

## 13. Test results (final run)

| Check | Result |
| --- | --- |
| `pnpm check` (owner content) | **exit 0**: Vitest **490 / 490** (48 files); Playwright **235 passed, 2 skipped** (lightbox: no real screenshot), prefetch expected failure annotated |
| Completed scenario, full desktop suite | **203 passed**, prefetch expected failure annotated |
| Focused scenario, full desktop suite | **182 passed, 11 skipped**, prefetch expected failure annotated |
| Negative check (old text poster) | `media-and-logos.spec.ts` **fails** on the two poster routes, as intended |
| `pnpm content:release-check` | exit 1 (expected): 59 placeholders, 3 draft articles |
| `pnpm audit` | exit 1: the same 4 advisories (1 critical, 2 high, 1 low), dev tooling; left for REVAMP_05 |

New tests:
- `svgSafety.test.ts` (14);
- `SkillGroups.test.tsx` (+1);
- `releaseCheck.test.ts` (+1);
- `media-and-logos.spec.ts` (18 desktop + 18 mobile).

Adjusted for the new data shape, with no weakened assertions:
- `SkillGroups.test.tsx` fixture;
- `resume.test.ts` (compares names).

## 14. Static export

123 files (113 before plus the 10 logos). No fixture text or synthetic files. Every logo is served from
`/images/technologies/`, and no page requests anything from another origin (tested on every route).

## 15. Modified files

- **Content:**
  - `content/data/skills.yaml`: `logos` and `logoCredits` added; skills unchanged.
  - `content/copy/resume.yaml`: `logoCreditsTitle`.
  - `content/copy/common.yaml`: `footer.logoCreditsLabel`.
- **Assets:** `public/images/technologies/` (10 SVGs).
- **Source:**
  - `src/lib/content/loadContent.ts`
  - `src/lib/content/releaseChecks.ts`
  - schemas: `professional.ts`, `site.ts`, `routes.ts`
  - `src/components/ui/TechnologyName/` (new)
  - `TechStack` (tsx, scss)
  - `SkillGroups` (tsx, scss, test)
  - `Footer` (tsx, scss)
  - `Header.module.scss`
  - `FeatureShowcase.module.scss`
  - `src/app/layout.tsx`
  - `src/app/resume/page.tsx` + scss
- **Tests:**
  - `tests/e2e/media-and-logos.spec.ts` (new)
  - `src/lib/content/svgSafety.test.ts` (new)
  - `tests/fixtures/completedContent.ts`
  - `tests/integration/releaseCheck.test.ts`
  - `tests/integration/resume.test.ts`
- **Docs:**
  - `docs/design-v2/TECHNOLOGY_LOGOS.md`
  - `OWNER_CONTENT_GUIDE.md`
  - `COMPONENT_INVENTORY.md`
  - `ACCEPTANCE_CRITERIA.md`
  - `REVAMP_BUILD_ORDER.md`
  - this report and `REVAMP_04_SOURCE_REVIEW.md`
- **Dependencies added: none.**

## 16. Remaining limitations

- Most Overview skills (React, Node.js, Python, GraphQL) are text-only by brand rule. Written permission would
  allow their logos; ask the owners at the addresses in `TECHNOLOGY_LOGOS.md`.
- Three logos (Next.js, Tailwind CSS, Buildkite) rest on a reasonable reading of terms that don't mention
  portfolios.
- The MIT-licensed Storybook and FastAPI icons are credited by name and license. The full license text is not
  reproduced on the site.
- The synthetic `.webm` remains a text stand-in, since no test plays video. The scan's 24 px card-title hits are
  stretched links.
- No screen-reader session was run. The checks are Chromium only.

## 17. Evidence

`docs/screenshots/revamp-04/` (git-ignored):

- **`owner-content/`:**
  - Overview at 1440 × 900, 1536 × 864 and 1920 × 1080;
  - Core Skills close-ups at 1440 and 1920;
  - Technical skills close-up;
  - résumé first screen, full desktop page and print preview, plus `resume-print.pdf`;
  - Overview and résumé at 390 × 844, with full pages at 390 and 320;
  - phone skills close-ups;
  - each secondary screen at 320 and 390 (full page) and 768 × 1024;
  - `capture-report.json`.
- **`completed-content-SYNTHETIC/` and `focused-content-SYNTHETIC/`:** the same set with test content.

Package: `docs/reviews/REVAMP_04_REVIEW.zip`.

## 18. Verdict

Ready for owner review:
- Ten permitted, official logos are configured once and shown in both Core Skills and Technical skills.
- Every omission has a stated reason, and the required notices are on the site.
- Two touch-target defects and the broken synthetic poster are fixed, with a test that catches broken media.
- The approved design and the Overview containment are unchanged.

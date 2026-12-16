# REVAMP_02.2 — ScriptBoard product showcase: report

Branch `design/portfolio-v2` (on `894fc7c`). Not committed, pushed or deployed. REVAMP_03 not started. The ScriptBoard
repository was not inspected or changed.

## 1. Baseline (before any change)

`pnpm check` on the untouched tree **did not pass**: Vitest 427 / 427, Playwright 186 passed, **4 failed**, plus the
documented Windows prefetch expected failure. The four failures are the containment tests at 1680 × 1050, 1600 × 900,
1536 × 864 and 1440 × 900 (content / space in `main`: 965 / 940, 849 / 790, 894 / 754, 932 / 790). The REVAMP_02.1
report (190 / 190) predates commit `894fc7c` ("chore: update info"); the hero now has a four-line headline, a longer
introduction and longer metric labels, and is taller than the space allows. The featured card is not the cause. The
hero and metrics are protected in this phase, so this was **not changed** and is reported for a decision (section 9).

## 2. Featured project changes

| Field | Before | After |
| --- | --- | --- |
| `name` | Clipboard Security Sanitizer | ScriptBoard |
| `summary` | A privacy-first tool that detects and redacts … | A developer-focused clipboard workspace to streamline repetitive workflows, transform copied content, organize snippets and protect sensitive information. |
| `categories` | security, developer-tools | productivity (Developer Productivity), desktop (Desktop Applications), security |
| `icon` | shield | terminal (only shown if the project stops being featured) |
| `showcase` | — | 4 previews: App UI and Sanitizer `confirmed`; Smart Paste and Favorites `unconfirmed` |
| slug, technologies, status, claimStatus, illustration, architecture, demo and article links | unchanged | unchanged |

The suggested summary ("… designed to streamline … organize reusable snippets …") wraps to four lines at 1536 × 864
and made the card 24 px taller there; per the brief ("concise enough to preserve the existing card dimensions") it was
shortened by two words ("designed", "reusable"). Measured in the real card: three lines from 1536 to 1920, four at
1440, where the card is still 15 px shorter than before because "ScriptBoard" fits on one line.

Smart Paste and Smart Favorites are `unconfirmed` because no implementation was found in the ScriptBoard repository
(SCRIPTBOARD_SHOWCASE_01 / 01.1). They are configured but appear on no page until the owner sets `confirmed`.

## 3. Preview component architecture

- **`FeatureShowcase`** (`src/components/portfolio/`, server, presentational): maps previews to panels (screenshot via
  `next/image` `fill` + `object-fit: contain`, or `MediaPlaceholder`; description; recording link once available).
  Several previews → `Tabs`; one → the panel alone. No project-specific code.
- **`Tabs`** (`src/components/ui/`, the only client code added): WAI-ARIA tabs with automatic activation, roving
  `tabindex`, Arrow/Home/End, `useId` ids, panels rendered on the server and stacked in one grid cell
  (`visibility: hidden` + `inert` for hidden ones), so switching never changes the size. No timers, no autoplay.
- **Sizing:** below `$desktop` frames are 16:9. From `$desktop`, `FeaturedProject`'s preview slot stretches to the card
  and centers its content (the illustration fallback looks as before); the showcase uses `contain: size`, so it fills
  the height the text column already sets and never adds height.
- **Routes:** overview and catalog choose, in one place each: confirmed previews → `FeatureShowcase`; none →
  `illustration` → `RedactionPreview`; neither → nothing. The case study page is unchanged (REVAMP_03).
- `MediaPlaceholder` gained an optional `className`.

## 4. Content configuration (`content/data/projects.yaml`, per project)

`showcase[]`: `id` (kebab-case, unique), `label` (≤ 16 chars), `description` (≤ 120 chars), `availability`
(`confirmed` | `unconfirmed`), optional `image` (`src` must match `/images/projects/<kebab>/<kebab>.(webp|png|jpg|jpeg)`,
`alt` required), optional `demo` (slug of a demonstration of the same project). 1–4 entries. Copy: `showcase.label`
and `showcase.mediaPlaceholder` in `content/copy/projects.yaml`. Loader `getShowcasePreviews()` returns confirmed
previews only and fails the build on a missing screenshot or a wrong demo; `findContentReferenceErrors()` (validate
and release check) reports the same for every preview.

## 5. Asset placement (owner)

`public/images/projects/scriptboard/` — suggested: `app-overview.webp`, `smart-paste.webp`, `smart-favorites.webp`,
`sanitizer.webp`. 16:9, 1600 × 900 (≥ 1280 × 720), WebP (PNG if text is soft), < 300 KB, window only. Then add
`image: { src: /images/projects/scriptboard/app-overview.webp, alt: … }` to the preview. Full instructions: owner
content guide, "Feature previews (`showcase`)" and "Project media". No React change is needed to add, remove,
reorder, confirm or link previews.

## 6. Missing assets the owner must supply

All four screenshots (none exists). Confirmation of Smart Paste and Smart Favorites in the running app before setting
`confirmed`. Optional: recordings (`demos.yaml`), then `demo:` on a preview. The case study's nine sections.

## 7. Files

Modified: `content/case-studies/clipboard-security-sanitizer.md` (9 intended sections, placeholders only),
`content/copy/overview.yaml` (comment), `content/copy/projects.yaml`, `content/data/projects.yaml`,
`src/app/page.tsx`, `src/app/projects/page.tsx`, `FeaturedProject.module.scss`, `MediaPlaceholder.tsx`,
`loadContent.ts`, `releaseChecks.ts`, `schemas/projects.ts`; tests `page.test.tsx`, `contentScenarios.test.tsx`,
`schemas.test.ts`, `tests/integration/projects.test.ts`, `tests/e2e/overview-dashboard.spec.ts`; docs
`OWNER_CONTENT_GUIDE.md`, `COMPONENT_INVENTORY.md`, `CLAIMS_LEDGER.md`, `design-v2/REVAMP_BUILD_ORDER.md`.
New: `src/components/portfolio/FeatureShowcase/` and `src/components/ui/Tabs/` (component, styles, tests). No
dependency added. Verbatim copies and diffs: `REVAMP_02_2_SOURCE_REVIEW.md`.

## 8. Test results (actual)

| Check | Result |
| --- | --- |
| `pnpm check` (final) | **exit 1**, only from the 4 pre-existing containment failures (section 9) |
| Vitest | **467 / 467** (+40: Tabs 9, FeatureShowcase 5, scenarios 7, schema 16, references 3; page test strengthened) |
| Playwright (real content) | **194 passed, 4 failed** (pre-existing), prefetch expected failure annotated; +8 new tests pass |
| Completed scenario (3 confirmed incl. 16:9 and 4:3 synthetic test images, 1 unconfirmed) | overview, responsive, app-shell, projects specs **96 / 96** |
| Focused scenario (1 confirmed preview, single mode) | **84 passed, 8 skipped** (tab tests skip with a stated reason: one preview has no tabs) |
| Content validation / release check | valid; release check exit 1 as expected: 59 placeholders (61 before; case study 11 → 9), 3 drafts |
| Static export | 112 files; no synthetic image, no `images/projects/`, no unconfirmed preview text on the overview or catalog |
| Content restoration | scenario content swapped in and out twice from a verified backup; all 26 files of `content/` and `public/` match the intended checksums |

New tests cover: selection by click, Arrow/Home/End with wrap, roving focus, one visible panel, Tab into the visible
panel, focus outline 2 px solid, 44 px tab targets at 390 px, unconfirmed never shown, zero/one/several confirmed,
illustration fallback, configured screenshot with alt, missing screenshot fails, invalid paths (remote, nested, `../`,
case, format, SVG), duplicate ids, > 4 previews, label/description limits, demo of another project or unknown, link
only for available recordings, catalog uses the same previews, and **no card moves when switching** at all six sizes.

## 9. Desktop containment (content / space in `main`, CSS px)

| Viewport | Before (real content) | After (real content) | Completed scenario | Focused scenario |
| --- | --- | --- | --- | --- |
| 2560 × 1440 | fits | fits | fits | fits |
| 1920 × 1080 | 970 / 970 | 970 / 970 | 970 / 970 | 970 / 970 |
| 1680 × 1050 | **965 / 940** | **965 / 940** | fits | fits |
| 1600 × 900 | **849 / 790** | **849 / 790** | fits | fits |
| 1536 × 864 | **894 / 754** | **894 / 754** | 754 / 754 | 754 / 754 |
| 1440 × 900 | **932 / 790** | **918 / 790** | 790 / 790 | 790 / 790 |

The showcase passes containment at all six sizes in both synthetic scenarios and does not worsen the real-content
overflow anywhere (14 px better at 1440). The real-content failures come from the taller hero; fixing them needs a
decision on the hero or metrics text or layout, which this phase may not touch.

## 10. Accessibility

Tablist named "Feature previews"; tabs `aria-selected`, `aria-controls`; panels `role="tabpanel"`, `aria-labelledby`,
focusable only when shown; hidden panels `inert` and `visibility: hidden`; selected state = underline + brighter text
+ `aria-selected` (not color alone); global 2 px cyan focus outline; 44 px targets; screenshots require `alt`;
placeholder is text. axe (WCAG 2.2 A/AA) passes in the existing route specs, including the overview and catalog. No
screen-reader session was run.

## 11. Screenshots (git-ignored)

`docs/screenshots/revamp-02.2/`: `before/` and `after/` (1440 × 900, 1536 × 864, 1920 × 1080, 390 × 844, 390 full page,
featured card per preview state), `comparisons/` (before | after at the three desktop sizes and 390 × 844),
`completed-content/` and `focused-content/` (synthetic test images, every preview state). The synthetic images are
labelled "SYNTHETIC TEST IMAGE" and exist only in those review screenshots.

## 12. Review package

`docs/reviews/REVAMP_02_2_REVIEW.zip`: this report, the source review and all screenshots above.

## 13. Remaining limitations

- Containment fails at four sizes with the current real content (pre-existing, section 9).
- No genuine screenshot exists; both published previews show placeholders until the owner adds them.
- At 1440 × 900 the summary takes four lines; the desktop frame is about 150–180 px tall in the dense tiers, so small
  text in screenshots will be hard to read there — capture at a modest window size.
- The case study shows the "Smart Paste" and "Smart Favorites & Command History" headings as "To be written" under the
  draft badge; the release check blocks publication until each is filled with confirmed content or removed.
- The page address stays `/projects/clipboard-security-sanitizer`; renaming the slug would change routes and links.
- The demonstration record is still titled "Clipboard Security Sanitizer walkthrough" (it shows the sanitizer).
- The catalog's featured card uses the same showcase; the case study page keeps the illustration until REVAMP_03.

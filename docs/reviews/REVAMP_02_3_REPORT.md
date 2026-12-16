# REVAMP_02.3 — Content resilience and product media refinement: report

Branch `design/portfolio-v2` (on `894fc7c`, with the uncommitted REVAMP_02.2 work). Not committed, pushed or deployed.
REVAMP_03 not started. ScriptBoard not touched.

## 1. Baseline (reproduced before any change)

REVAMP_02.2 state: Vitest 467 / 467; Playwright 194 passed, 4 failed (containment at 1680 × 1050, 1600 × 900,
1536 × 864, 1440 × 900; content / space in `main` 965 / 940, 849 / 790, 894 / 754, 918 / 790).

## 2. Root causes

Measured in the real export (hero = the first grid row; the metrics column is always shorter):

| Size | Hero | Headline | Introduction | Metric labels (lines) | Hero budget (fits at) |
| --- | --- | --- | --- | --- | --- |
| 1920 × 1080 | 327 | 4 lines at 36 px, 698 px wide | 3 lines (60ch cap) | 2,2,2,3 | — (fits) |
| 1680 × 1050 | 327 | 4 lines, 648 px | 3 lines | 3,3,2,3 | ≈ 302 |
| 1600 × 900 | 327 | 4 lines, 619 px | 3 lines | 3,3,2,3 | ≈ 268 |
| 1536 × 864 | 351 | 4 lines, 592 px | 4 lines | 3,3,2,3 | ≈ 212 |
| 1440 × 900 | 351 | 4 lines, 553 px | 4 lines | 3,3,3,4 | ≈ 224 |

1. The owner's headline (118 characters) wraps to four lines at every desktop size: the portrait took 34 % of the hero,
   leaving the text 553–698 px.
2. The introduction (243 characters) was capped at 60ch, so it wrapped to 3–4 lines even where the column was wider.
3. Metric labels are not the cause: the metrics column is 195–227 px, below the hero at every size.
4. At 1536 × 864 and 1440 × 900 the row below the hero has also grown with the real content (Experience 2 positions,
   Philosophy, featured card: 486–534 px). Diagnostics (test browser only, owner files untouched): even with the
   headline cut to 60 characters and the introduction to 140, those two sizes do not fit. They cannot be fixed in
   the hero and metrics alone without type below the featured title or hidden content.

**Owner decision (asked during this phase):** 1536 × 864 and 1440 × 900 scroll inside `main`, like 1366 × 768.

## 3. Layout adjustments (smallest effective set; `ProfileHero.module.scss` only)

| Rule | Before | After | Applies |
| --- | --- | --- | --- |
| Hero columns (portrait / text) | 34 % / rest | **26 %** / rest | from `$desktopLarge` (1280 px) |
| Introduction `max-width` | 60ch | **75ch** | from `$desktopLarge` |
| Headline wrapping | default | `text-wrap: pretty` | from `$desktopLarge` |
| Headline size | 2.25rem | **2rem** (`$fontSize2xl`, the featured title's size) | short desktop windows only (`$compactDashboard`) |
| Gap between text and actions | 16 px | **8 px** | short desktop windows only |

Not changed: the overview grid (27 / 41 / 32), metrics, every other section, tokens, colors, mobile and tablet. A
first candidate that also narrowed the metrics (28 %) failed the existing "evidence links keep their touch target
without growing the tiles" test (29 px growth) and was dropped, so that test needs no change.

## 4. Owner copy

Unchanged: `profile.yaml`, `metrics.yaml`, `experience.yaml`, `skills.yaml` are byte-identical to `894fc7c`. No text
was shortened, rewritten, hidden or truncated.

## 5. Before and after (real content; content / space in `main`, hero height, CSS px)

| Size | Before | After | Hero | Featured card |
| --- | --- | --- | --- | --- |
| 2560 × 1440 | 1330 / 1330 fits | 1330 / 1330 fits | 327 → 287 | 1186 × 289, unchanged |
| 1920 × 1080 | 970 / 970 fits | 970 / 970 fits | 327 → 287 | 1186 × 289, unchanged |
| 1680 × 1050 | 965 / 940 **scrolls** | 940 / 940 **fits** | 327 → 287 | 1105 × 289, unchanged |
| 1600 × 900 | 849 / 790 **scrolls** | 790 / 790 **fits** | 327 → 265 | 1057 × 249, unchanged |
| 1536 × 864 | 894 / 754 scrolls | 808 / 754 scrolls (owner decision) | 351 → 265 | 1015 × 249, unchanged |
| 1440 × 900 | 918 / 790 scrolls | 868 / 790 scrolls (owner decision) | 351 → 301 | 951 × 273, unchanged |
| 1366 × 768 | 982 / 658 scrolls | 916 / 658 scrolls (accepted) | 392 → 325 | unchanged |
| 390 × 844 | page scrolls | page scrolls, identical | 495 → 495 | unchanged |

The "before" images are the REVAMP_02.2 rules re-applied in the test browser to the same export; they reproduce the
02.2 measurements exactly (965, 849, 894, 918, 982; hero 327 / 351).

## 6. The 18 mandatory containment results

| Size | Owner content | Completed synthetic | Focused launch |
| --- | --- | --- | --- |
| 2560 × 1440 | fits | fits | fits |
| 1920 × 1080 | fits | fits | fits |
| 1680 × 1050 | fits | fits | fits |
| 1600 × 900 | fits | fits | fits |
| 1536 × 864 | scrolls inside `main`, all reachable (owner decision) | fits | fits |
| 1440 × 900 | scrolls inside `main`, all reachable (owner decision) | fits | fits |

16 of 18 fit; the other two scroll by decision. Test change: those two sizes moved from `FIT_VIEWPORTS` to
`SCROLLING_VIEWPORTS` (the reachability test runs there); the fit assertions themselves are unchanged for the other
four, and the preview-switching and tall-portrait checks still run at all six (`MANDATORY_DESKTOP_VIEWPORTS`).

**Content resilience** (each text grown alone, test browser only; largest growth that still fits):

| Size | Headline | Introduction | Metric labels |
| --- | --- | --- | --- |
| 2560 × 1440 | +100 % | +100 % | +100 % |
| 1920 × 1080 | +40 % | +70 % | +100 % |
| 1680 × 1050 | 0 % | +20 % | +50 % |
| 1600 × 900 | 0 % | +20 % | +50 % |

Realistic resilience, not unlimited capacity: a longer headline at 1680 or 1600 adds a line and `main` scrolls
gracefully (nothing is cut off; header and footer stay put).

## 7. Media expansion

`MediaLightbox` (`src/components/ui/`, client, two `useRef`s, no dependency): a configured screenshot is a button
(the image plus a small always-visible "View larger" label) that opens a native modal `<dialog>` with the same image,
fitted with `object-fit: contain` in up to 96vw × 92dvh (no cropping). `showModal()` makes the page inert and puts the
dialog in the top layer; focus moves to the close button (44 px, accessible name "Close larger view"); Escape, the close
button or a backdrop click close it, and focus returns to the screenshot. The inline image fills the frame the card
already sizes, so the card never changes. `FeatureShowcase` uses it only when `image` is configured; placeholders get
no button and no dialog. Copy: `showcase.expandLabel`, `showcase.closeLabel`.

## 8. Accessibility

Button with `aria-haspopup="dialog"`, name from the image `alt` plus the visible label; dialog named by `alt`; close
button named; visible focus (inset outline on the image button, global 2 px cyan on the close button); keyboard: Enter
opens, Tab never reaches the page behind (verified over four presses), Escape closes, focus restored (tested on
desktop and mobile); 44 px close target; `overscroll-behavior: contain`. Native `<dialog>` lets Tab move to the
browser's own controls after the close button, which is standard platform behavior. axe (WCAG 2.2 A/AA) passes on
every route. No screen-reader session was run.

## 9. Test results (actual)

| Check | Result |
| --- | --- |
| `pnpm check` (owner content) | **exit 0**: Vitest **471 / 471**; Playwright **199 passed, 2 skipped** (dialog tests: no confirmed screenshot yet, stated reason), prefetch expected failure annotated |
| Completed scenario (3 confirmed previews with 16:9 and 4:3 synthetic test images) | overview, responsive, app-shell, projects specs **99 / 99**, incl. the dialog at 1536 × 864 and 390 × 844 |
| Focused scenario (1 confirmed preview with a 4:3 synthetic test image) | **87 passed, 8 skipped** (tab tests: one preview has no tabs) |
| Content | swapped from a verified backup for each scenario; all 26 files of `content/` and `public/` match the intended checksums afterwards |
| Export | 112 files; no synthetic image, `images/projects/` or fixture text |

New tests: `MediaLightbox.test.tsx` (4), FeatureShowcase expand / no-expand assertions, e2e "a preview without a
screenshot never offers to open it larger", and "a screenshot opens larger, uncropped, from the keyboard and closes
back to it" at 1536 × 864 and 390 × 844. Two test corrections made during verification: `measureCards` now compares
page coordinates (scrolling a control into view on a phone is not a layout change), and the size check requires a
clearly larger image on desktop and, on a phone where a landscape image already spans the card, at least the same size
and 80 % of the screen width.

## 10. Modified files (this phase)

`src/components/portfolio/ProfileHero/ProfileHero.module.scss`; new `src/components/ui/MediaLightbox/` (component,
styles, test); `src/components/portfolio/FeatureShowcase/FeatureShowcase.tsx`, `.module.scss`, `.test.tsx`;
`src/lib/content/schemas/projects.ts` (two copy keys); `content/copy/projects.yaml` (two labels); `src/app/page.tsx`,
`src/app/projects/page.tsx` (pass the labels); `tests/e2e/overview-dashboard.spec.ts`; docs `OWNER_CONTENT_GUIDE.md`,
`COMPONENT_INVENTORY.md`, `design-v2/REVAMP_BUILD_ORDER.md`. `src/app/page.module.scss` was changed and then reverted
(unchanged).

## 11. Remaining limitations

- 1536 × 864 and 1440 × 900 scroll inside `main` with the owner's content (decision); synthetic content fits there.
- 1680 and 1600 have no headroom for a longer headline (section 6).
- In short windows the headline is 2rem, the same size as the featured title (still first and bold).
- The expansion is verified with synthetic test images only; no real ScriptBoard screenshot exists yet.
- On a phone a landscape screenshot cannot be wider than the screen, so the larger view mainly removes surrounding
  content; rotating the device enlarges it.

## 12. Evidence

`docs/screenshots/revamp-02.3/` (git-ignored): `before/`, `after/` (2560, 1920, 1680, 1600, 1536, 1440, 1366, 390,
390 full page), `comparisons/` (1680, 1600, 1536, 1440, 1920, 390), `completed-content/` (incl. `expanded-1536x864.png`
and `expanded-390x844.png` with the labelled SYNTHETIC TEST IMAGE), `focused-content/`. Source:
`REVAMP_02_3_SOURCE_REVIEW.md`. Package: `docs/reviews/REVAMP_02_3_REVIEW.zip`.

## 13. Verdict

Ready for owner review: containment fits at 1600 × 900 and above with the owner's unchanged copy, the two short
laptop sizes scroll gracefully by decision, all three content scenarios behave as specified, and screenshots can be
opened larger once real ones are added.

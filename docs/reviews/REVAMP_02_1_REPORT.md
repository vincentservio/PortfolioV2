# REVAMP_02.1 — Targeted Overview visual refinement: report

Branch `design/portfolio-v2` (on `d103f98`; `main` untouched). Not committed, pushed, merged or deployed. REVAMP_03
not started. The V2 composition and components are unchanged; only the eight authorized refinements were made.

## Changes

| Item | Before (REVAMP_02) | After | Where |
| --- | --- | --- | --- |
| 1. Content width | 94.5 % at 1440, 73.8 % at 1920, 55.3 % at 2560; main's edges 7–15 px off the header's | Fluid gutter `max(32px, 4.5vw)`: **91.0 % from 1280 to 1680**, 1640 px cap (85.4 % at 1920, 64.1 % at 2560); header, main and footer edges **identical** at all 8 measured sizes | `_vars.scss` (`$containerMaxWidth` 1640, `$desktopGutter`), `Container.module.scss`, `layout.module.scss` (`scrollbar-gutter: stable both-edges`) |
| 2. Featured card | Bright teal upper-left. Cause: the 45 % cyan border-gradient layer showed through the translucent tint | Opaque surface layer under a 5 % cyan → navy tint; border gradient softened (32 % / 30 %). Illustration and actions unchanged | `Card.module.scss`, `_vars.scss` |
| 3. Core Skills | Irregular wrapping pills | Aligned grid of logo + name (columns ≥ 7rem: 2 in the 1440 sidebar, 3 where wider), no per-skill pill; 20 px logos; text-only skills keep alignment with a small dot | `TechStack.module.scss` |
| 4. Project icons | None | Optional `icon` per project (fixed set: shield, layers, laptop, gauge, workflow, document, terminal, database, assistant → Lucide). Set for the three projects (presentation only). Decorative, inside the h3; the catalog passes none, so it is unchanged | `schemas/projects.ts`, `projects.yaml`, `ProjectCard`, `page.tsx` |
| 5. Typography and spacing | Muted experience summaries; blank block in short Experience cards; tall mobile hero | Summaries `$textSecondary`; the timeline takes the card's spare height (positions spread, connectors still join); square portrait on phones/tablets; hero actions side by side at 390 px (stacked at 320); tighter phone metric tiles; 16 px heading spacing on all sizes; compact-tier featured stack gap 4 px (spacing only, no text size changed) | `ExperienceTimeline`, `ProfileHero`, `ProjectMetrics`, `page.module.scss`, `FeaturedProject` |
| 6. Verified evidence | Label only in a mouse-hover `title` tooltip | Demonstrated issue fixed: the label is also shown as a small visible tag on keyboard focus and hover. Checked: accessible name "Verified evidence", 2 px focus outline, 44 × 44 px target (new browser test) | `ProjectMetrics.module.scss`, `overview-dashboard.spec.ts` |

## Containment (production export; content height vs. space in `main`, CSS px; `main` never scrolls at the six targets)

| Viewport | Placeholder | Completed (synthetic, real logos) | Focused launch |
| --- | --- | --- | --- |
| 2560 × 1440 | 807 / 1314 | 733 / 1314 | 667 / 1314 |
| 1920 × 1080 | 807 / 954 | 733 / 954 | 667 / 954 |
| 1680 × 1050 | 807 / 924 | 789 / 924 | 710 / 924 |
| 1600 × 900 | 691 / 774 | 673 / 774 | 602 / 774 |
| 1536 × 864 | 715 / 738 (23 spare) | 673 / 738 | 602 / 738 |
| 1440 × 900 | 754 / 774 (20 spare) | 673 / 774 | 602 / 774 |
| 1366 × 768 | scrolls (accepted) | scrolls (accepted) | fits |

## Tests and checks

| Check | Result |
| --- | --- |
| `pnpm check` | **exit 0**: Vitest 427 / 427 (+3: project icon ×2, unknown icon); Playwright 190 / 190 (+1: evidence focus) |
| Completed / focused scenarios | Overview, responsive and app-shell specs 80 / 80 each; validation passes; 8 logos local (`image/svg+xml`), no external requests |
| `pnpm content:release-check` | exit 1, unchanged: 119 placeholders, 3 drafts |
| `pnpm audit` | exit 1, unchanged: 1 critical (`cross-spawn`, separate task) |
| Export | 100 files; no fixture, logo, raw placeholder or `evidenceNote`; no external `src`/`href` |
| Content restored | All 25 content files match their checksums after the fixture builds; `public/` absent |

Test updates: one layout test ("contact details … share the window evenly") hard-coded the header content edge as
`header width − 64` (the old 32 px padding); it now measures the header's content box, a stricter alignment check.
The prefetch test marked `x` is the documented expected Windows failure (annotated, not counted as failed).

## Intentional deviations

- Content stays at 91 % only up to 1680 px; larger monitors are capped at 1640 px (85 % at 1920) for line length
  and card proportions.
- The experience positions spread across a stretched card instead of leaving the space below them.
- The verified label appears on focus and hover as a small tag (the reference shows no badge label).
- Project icons are a fixed, content-selected set; the reference's exact glyphs are approximated with Lucide.
- No logo is committed (unchanged licensing position, `design-v2/TECHNOLOGY_LOGOS.md`).

## Evidence

`docs/screenshots/revamp-02.1/` (placeholder content at 1440 × 900, 1536 × 864, 1920 × 1080, 1366 × 768,
390 × 844, 390 and 320 full page, 768; `completed-content/`, `focused-content/`; `core-skills-logos-1536.png`,
`-390.png`; `comparisons/`: REVAMP_02 vs 02.1 at four sizes plus completed content and Core Skills, and reference vs
02.1 desktop, completed and mobile). Source excerpts: `REVAMP_02_1_SOURCE_REVIEW.md`. Package:
`docs/reviews/REVAMP_02_1_REVIEW.zip`.

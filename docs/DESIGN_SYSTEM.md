# Design system

**Status (REVAMP_02, 2026-12-02):** the V2 design system, application shell and Overview are implemented on
`design/portfolio-v2`. Secondary pages use the V2 tokens but keep their V1 layouts until REVAMP_03. See
`COMPONENT_INVENTORY.md` for components and variants and `design-v2/DESIGN_SPEC.md` for the measured reference.

The authoritative reference is `docs/references/v2/desktop/overview.png`; `docs/references/v2/mobile/overview.png`
guides mobile. The V1 references (`docs/references/desktop/`, `mobile/`) are history.

## Direction (V2)

A deliberately designed, dark navy product interface. Restrained cyan marks actions, links, focus, the current
page and identity; violet appears in three places only (the philosophy card, the far end of the featured card's
border, earlier positions on the experience timeline). Off-white headings, readable blue-grey secondary text,
thin borders, 14–16 px card radii, pill-shaped actions and Geist throughout. Hierarchy comes from scale, weight
and composition, not decoration: the hero and metrics are open (no card), the featured project has the only
gradient edge, project cards are interactive, the philosophy card is a quiet violet tint.

Do not use: generic templates, a card around everything, excessive pill badges, multiple competing gradients,
neon bloom or glow, glassmorphism (except the mobile tab bar's existing blur), decorative waves or arcs,
continuously animated backgrounds, skill percentages, fake terminal or OS chrome, or clutter.

## Token source

All tokens live in [`src/styles/_vars.scss`](../src/styles/_vars.scss). This document describes how to use them.
It does not repeat their values.

```scss
@use "@/styles/vars" as vars;

.projectCard {
  padding: vars.$spacingLg;
  border: 1px solid vars.$subBorder;
  border-radius: vars.$radiusCard;
  background: vars.$surface;
  color: vars.$textPrimary;
}
```

| Group       | Tokens                                                                                                                                                                                            | Use                                                                               |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Base colors | `$navy` `$cyan` `$cyanHover` `$violet` `$offWhite` `$shadowBase`                                                                                                                                  | Build semantic tokens from these. Use `$cyan`/`$violet` directly only as accents. |
| Backgrounds | `$background` `$surface` `$surfaceElevated`                                                                                                                                                       | Page, card and raised card (also tiles, pills)                                    |
| Borders     | `$border` `$subBorder` `$borderHover` `$borderActive`                                                                                                                                             | Default, subtle (card edges, rules), hover, active or selected                    |
| Text        | `$textPrimary` `$textSecondary` `$textMuted` `$textOnPrimary`                                                                                                                                     | `$textOnPrimary` is for text on cyan fills                                        |
| Semantic    | `$success` `$error` `$warning` `$info`                                                                                                                                                            | Each its own hue, never the accent; always with text or an icon                   |
| Transparent | `$cyanOverlay` `$violetOverlay` `$surfaceOverlay` `$shadowColor` `$shadowColorStrong`                                                                                                             | Hover and selected tints, overlays                                                |
| Gradients   | `$featuredGradient` `$borderGradient` `$tintedGradient`, plus `$tintedBorder`                                                                                                                     | The featured card (`Card featured`) and the philosophy card (`Card tinted`) only  |
| Shadows     | `$shadowSmall` `$shadowMedium` `$shadowElevated` `$shadowOverlay`                                                                                                                                 | Use sparingly; no glow                                                            |
| Focus       | `$focusOutline` `$focusOutlineOffset`                                                                                                                                                             | Applied globally through `:focus-visible`                                         |
| Spacing     | `$spacingXs` (4) to `$spacing3xl` (64)                                                                                                                                                            | Margins, padding and gaps                                                         |
| Radii       | `$radiusSmall` `$radiusButton` `$radiusCard` `$radiusLarge` `$radiusFull`                                                                                                                         |                                                                                   |
| Typography  | `$fontFamilySans` `$fontFamilyMono`, `$fontSize*` (incl. `$fontSizeHeadline` 2.25rem), `$fontWeight*`, `$lineHeight*` (incl. `$lineHeightDisplay`), `$letterSpacingEyebrow` `$letterSpacingTight` | Geist for UI text (tags are sans-serif since V2), Geist Mono for code             |
| Logos       | `$technologyLogoSize` (20 px)                                                                                                                                                                     | Technology logos beside Core Skills names                                         |
| Breakpoints | `$tabletPortrait` 600 (REVAMP_07, résumé category browsers), `$mobile` 640, `$tablet` 768, `$desktop` 1024, `$desktopLarge` 1280                                                                  | Always `min-width` (mobile first)                                                 |
| Layout      | `$containerMaxWidth` `$navigationHeight` `$mobileNavigationHeight` `$cardGap` `$minimumTouchTarget`                                                                                               |                                                                                   |
| Motion      | `$transitionFast` `$transitionNormal` `$transitionSlow` `$transitionEase`                                                                                                                         | Reduced motion is handled globally                                                |
| Layering    | `$zIndexNavigation` `$zIndexOverlay` `$zIndexDialog` `$zIndexTooltip`                                                                                                                             | The only z-index values allowed                                                   |

### Adding a token

Add a token only for a **shared** design decision: a new color, or a value used by several components.
Add it to `_vars.scss` in the matching group with a camelCase name, then list it here. Incidental
values (a specific grid placement or a one-off width) stay in the component stylesheet.

## Résumé sidebar (REVAMP_07)

- Layout: from `$desktopLarge` the document and the sidebar split `minmax(0, 7fr) minmax(0, 3fr)` (fr units share
  the width left after the gap); from `$desktop` to `$desktopLarge` the two sidebar cards sit side by side in
  equal columns below the document; narrower, everything stacks in source order.
- Category browsers split `35fr / 65fr` from `$tabletPortrait` with a hairline between, so stacked or side-by-side
  cards have aligned dividers. Below `$tabletPortrait` a native select replaces the category list.
- Category list widths adapt to the browser itself (container queries in rem, so enlarged text moves each step
  earlier): icons hide below 25.625rem and the select replaces the list below 18rem. Labels stay at
  `$fontSizeSm` and wrap between words (REVAMP_07.1; they used to step down to `$fontSizeXs` in the 1280 px
  sidebar). Words never break inside a label.
- Tokens: `$categoryHoverBackground`, `$categorySelectedBackground` (faint `$info` tints); the selected category
  adds a cyan left bar and a medium-weight cyan label, so selection is never color alone. Practice-note tags use
  `Tag variant="compact"` with `$tagCompactBackground`, `$tagCompactBorder` and `$info` text; practice icons use `$info`.
- Panels fade in over `$transitionFast` (opacity only; none with reduced motion). Heights follow content: a longer
  category makes the card taller, never a nested scroll.
- Panels never fade on paper (REVAMP_07.1): a panel shown only for print would restart the fade and print at
  opacity 0.
- `Card` accepts `--card-padding-inline` from a parent (the sidebar cards use `$spacingMd`), alongside the existing
  `--card-padding-block`.

## Engineering practices topics (REVAMP_07.1)

- Approved reference: `docs/references/v2/revamp-07-1-all-topics/All-topics.html` (Option 2, All topics).
- Eight topic buttons in two rows of four (`TopicSwitcher`), under the card heading and over a hairline. Columns
  are `repeat(4, minmax(0, auto))`: each as wide as its longest label plus an equal share of the rest, so they fit
  a 320 px phone. Labels `$fontSizeSm`, `$fontSizeXs` when the switcher is narrower than 22.5rem; two columns below
  14rem (only with enlarged text). Buttons are at least `$minimumTouchTarget` tall.
- Inactive labels are `$textSecondary` and unboxed; hover (pointer devices only) adds `$topicHoverBackground`.
  The selected button is cyan with `$topicSelectedBackground` and a 1 px `$topicSelectedBorder` outline drawn inset
  from its cell; the weight never changes, so no column moves. Forced colors: an underline marks it.
- Rows: every topic's three rows share one grid (subgrid), sized by the tallest row in each position across all
  topics, so the card, buttons, text starts and dividers stay put. Rows have `$spacingMd` block padding and a
  `$subBorder` hairline between them. Text: title `$fontSizeMd` semibold, summary `$fontSizeSm` `$textSecondary`,
  terms `$fontSizeXs` `$info` separated by middle dots.
- Drawings (`PracticeIllustration`): a column of 23 % (at most 6.5rem; 21 % below 22.5rem; none below 15rem), aspect
  1.08, CSS shapes over a faint dot grid. Tokens: `$illustrationLine` (`$info`), `$illustrationLineSoft`,
  `$illustrationLineFaint`, `$illustrationAccent` (`$cyan`), `$illustrationAccentFill`, `$illustrationGrid`,
  `$illustrationPaper` (`$surface`, hides lines behind filled shapes), `$illustrationMask` (opaque mask color).
- Motion: only the buttons' color and tint change (`$transitionFast`); none with reduced motion. No height
  animation. Paper prints the practice records instead (`PracticeCatalog`).

## Gradient borders

A gradient is not a valid `border-color`. Use background layers with a transparent border:

```scss
.featuredCard {
  border: 1px solid transparent;
  border-radius: vars.$radiusLarge;
  background:
    vars.$featuredGradient padding-box,
    linear-gradient(vars.$surface, vars.$surface) padding-box,
    vars.$borderGradient border-box;
}
```

The first layer is the faint tint, the second an opaque surface under it (REVAMP_02.1: without it the border
gradient showed through the translucent tint as a bright teal corner), and the last shows through the
transparent border.
This keeps `border-radius` and needs no extra DOM element. It is implemented once, as
`Card variant="featured"` (`src/components/ui/Card/Card.module.scss`). Use that variant rather than
repeating the CSS. If a non-card element ever needs a gradient border, move the rule into a
`gradientBorder` mixin in `src/styles/_mixins.scss` at that point.

## Shared styling patterns

`src/styles/_mixins.scss` (BUILD_ORDER_08) holds the patterns that several modules repeated word for word.
Use it with `@use "@/styles/mixins" as mixins;` and put the `@include` first in the rule. A pattern used by
one module stays in that module.

| Mixin                       | What it does                                                                                                   | Used by                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `eyebrow`                   | The small uppercase label: `$fontSizeXs`, medium weight, `$letterSpacingEyebrow` (0.08em), uppercase. No color | Featured eyebrows, the profile availability line, "On this page", the résumé label, draft labels |
| `stretched-link`            | A card title link whose `::after` covers the card (the card must be `position: relative`)                      | ProjectCard, DemoCard, ArticleCard                                                               |
| `visually-hidden`           | Text for screen readers that takes no space (REVAMP_02); pair it with a visible icon and a `title`             | ProjectMetrics (the verified label of the check badge)                                           |
| `card-grid($maxColumns: 3)` | One column, two from `$tablet`, three from `$desktopLarge` only when there are at least three cards            | Case studies and demonstrations catalogs (3); writing catalog and related lists (2)              |

Label styles: uppercase sans-serif (`mixins.eyebrow`) names a section or a document; the monospace StatusBadge
states a status value. The two kinds may sit side by side (the résumé header), but each kind looks the same
everywhere.

Other shared patterns:

| Pattern                                          | Where it lives                                                                                        |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Action styling (buttons and button-styled links) | `Button/Button.module.scss`, shared by Button, ButtonLink and IconButton through `getButtonClassName` |
| Label and value facts                            | The `FactList` component (rows, inline or stacked)                                                    |
| Gradient border                                  | `Card.module.scss`, `.featured`                                                                       |
| Visible focus                                    | `globals.scss` `:focus-visible` (applies everywhere; components do not restyle focus)                 |
| Off-screen until focused                         | `SkipLink.module.scss` (its only user)                                                                |

## Detail page spacing (BUILD_ORDER_08)

`PageHeader` keeps its padding on catalog pages. Detail pages (case study, demonstration, article, résumé) set
`--page-header-padding-end: $spacingMd` on their page class, so the first block follows the summary closely.
The detail headers share PageHeader's `backAction` (the link back to the catalog) and `eyebrow` (badges).

## Typography: words that must not break

Large headings may wrap at a hyphen. Where a break would leave a fragment alone ("UTF-" / "8"), the content
uses a non-breaking hyphen (U+2011) in that word, as in the UTF‑8 article title. No CSS or script processes text.

## Global styles

| File               | Responsibility                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| `_reset.scss`      | Box sizing, no default margins, responsive media, inherited form fonts, `prefers-reduced-motion` |
| `_typography.scss` | Body font, heading scale, `text-wrap`, monospace for code                                        |
| `globals.scss`     | Imports the above, dark `color-scheme`, page colors, link color, `:focus-visible` outline        |

## Layout grid and shell (implemented, BUILD_ORDER_02)

- `BentoGrid` has 1 column below `$tablet`, 6 from `$tablet` and 12 from `$desktop`, with a gap of `$cardGap`.
  Children span the full width by default. The page's SCSS places them, for example
  `@media (min-width: vars.$desktop) { .profileArea { grid-column: span 8; } }`. DOM order is reading
  order, so do not reorder items visually with `order` or explicit row placement.
- `Container` has `$spacingMd` side padding (`$spacingXl` from `$tablet`). From `$desktop` (REVAMP_02.1) its width is
  `min(100vw - 2 × $desktopGutter, $containerMaxWidth)`: a fluid gutter of `max(32px, 4.5vw)` gives about 91 % of the
  window (as in the V2 reference) from 1280 to 1680 px, capped at 1640 px on larger monitors. The width comes from
  the viewport, and `main` reserves its scrollbar gutter on both edges, so the header, main and footer share
  exactly the same edges.
- Below `$desktop` the header holds only the identity and the contact action, and the primary
  navigation becomes a fixed bottom tab bar (`$mobileNavigationHeight`, icon and label, `$zIndexNavigation`)
  that respects `env(safe-area-inset-bottom)`. The body reserves the same space, so the bar never covers content.
- V2 header (from `$desktop`): a three-column grid, identity left (a typographic initials mark derived from the
  profile name by `getInitials`, a hairline divider, name and title), plain navigation links centered, and the
  contact action right as the cyan-outlined `accent` button. No enclosing navigation pill and no header icons.
- The current page is cyan text with a 2 px cyan bar: under the label in the header, at the top edge of the
  tab in the mobile tab bar. `aria-current` also marks it, so color is not the only signal.
- Footer: the name left, the professional links right with hairline separators in the desktop window; an email
  link has an envelope icon instead of the external-link arrow.

## Desktop application window (BUILD_ORDER_03.1)

`$applicationWindow` in `_vars.scss` is the one media condition for it: `screen`, at least `$desktop` wide and
`$applicationWindowMinHeight` (640 px) tall. Inside it:

- `body` (`layout.module.scss`) is a three-row grid, `auto minmax(0, 1fr) auto`, exactly `100dvh` tall:
  header, main, footer. The skip link is `position: fixed`, so it takes no row.
- `main` is the only scroll container (`overflow-y: auto`, `min-height: 0`, a stable scrollbar gutter, and
  `scroll-padding-block` equal to its padding). Cards never scroll on their own.
- The footer is a compact fixed bottom row.

Outside it (narrower than `$desktop`, shorter than 640 px, zoomed so far that the CSS viewport drops below
`$desktop`, and in print) the page scrolls normally, as before. No JavaScript measures the viewport.

## Overview dashboard tiers (BUILD_ORDER_03.2, revised in REVAMP_02)

The overview fits one window without scrolling at 2560 × 1440, 1920 × 1080, 1680 × 1050, 1600 × 900, 1536 × 864
and 1440 × 900. Three tiers, spacing only (no text leaves the type scale, nothing is hidden or clipped):

| Condition                                                       | Card vertical padding         | Gap between cards    | Hero → body   | Section heading spacing |
| --------------------------------------------------------------- | ----------------------------- | -------------------- | ------------- | ----------------------- |
| `$desktopLarge` and wider                                       | `$spacingMd`                  | `$cardGap` 16        | `$spacingLg`  | `$spacingMd`            |
| `$spaciousDashboard` (taller than `$compactDashboardMaxHeight`) | `$spacingLg`                  | `$spacingLg`         | `$spacing2xl` | `$spacingMd`            |
| `$compactDashboard` (at most `$compactDashboardMaxHeight`)      | `$compactCardPaddingBlock` 12 | `$compactCardGap` 12 | `$spacingMd`  | `$spacingSm`            |

In the desktop window from `$desktopLarge`, the composition is centered vertically between header and footer:
`.overview` has `min-height: calc(100dvh - $shellChromeHeight)` (header, footer and main padding plus a 4 px
safety margin) and `align-content: center`. When content is taller (1366 × 768), the min-height has no effect
and `main` scrolls as before. Card headings on the overview use `$fontSizeLg` from `$desktopLarge`.

Shared components keep their roomy defaults everywhere else. Each exposes CSS custom properties with defaults,
which only the overview's `.overview` class (and SummaryCard, for its icon) sets:

| Component        | Custom property                | Default                                            |
| ---------------- | ------------------------------ | -------------------------------------------------- |
| `Card`           | `--card-padding-block`         | `$spacingMd`, `$spacingLg` from `$tablet`          |
| `SectionHeading` | `--section-heading-spacing`    | `$spacingLg`                                       |
| `SectionHeading` | `--section-heading-size`       | `$fontSizeXl`                                      |
| `SectionHeading` | `--section-heading-icon-color` | `$cyan`                                            |
| `BentoGrid`      | `--bento-grid-gap`             | `$cardGap` (the overview no longer uses BentoGrid) |

The header is `$navigationHeight` (64 px) on every page; its links keep the 44 px touch target.

## Overview grid (V2, REVAMP_02)

`src/app/page.module.scss`, ordinary CSS Grid and Flexbox; DOM order is reading order (hero, metrics, sidebar,
main column). Proportions measured on the reference:

| Range             | Arrangement                                                                                                                                                                                                                                                    |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ≥ `$desktopLarge` | `"hero hero metrics" / "sidebar main main"`, columns 27fr 41fr 32fr: hero 68 % (portrait ⅓ of it, landscape), metrics 32 % with a vertical rule; sidebar 27 % (Core Skills above Experience, which grows), main 73 % (featured project grows, lower row below) |
| `$desktop`        | Hero and metrics each full width; sidebar 32 % beside main 68 %                                                                                                                                                                                                |
| `$tablet`         | One column; the sidebar's two cards side by side; lower row in two columns                                                                                                                                                                                     |
| Phones            | One column in reading order; the hero keeps the portrait beside the text; natural page scrolling                                                                                                                                                               |

The lower row (supporting projects + philosophy) has one equal column per card from `$desktopLarge`
(`grid-auto-flow: column`), so 0, 1 or 2 projects never leave an empty cell; below that it has two columns and an
odd last card takes the full row.

## Print (BUILD_ORDER_07)

`$printBackground`, `$printText`, `$printMuted` and `$printBorder` are used only by `src/styles/_print.scss`: printed
pages are dark text on white with light rules, without the site header and footer. Components that must not split
across pages (positions, skill groups, qualifications) set `break-inside: avoid` in their own print rules.

## Contrast

WCAG 2.x contrast ratios of the V2 pairings (REVAMP_02, computed from the token values; translucent tints
composited over their surface). Body text needs 4.5:1, large text and UI parts 3:1.

| Foreground                      | On `$background`    | On `$surface`       | On `$surfaceElevated` | Other                                                  |
| ------------------------------- | ------------------- | ------------------- | --------------------- | ------------------------------------------------------ |
| `$textPrimary` `#F1F3F5`        | 16.89               | 15.13               | 13.43                 | 11.72 on the philosophy tint                           |
| `$textSecondary` `#B8C4D0`      | 10.60               | 9.50                | 8.43                  | 7.36 on the philosophy tint; 8.17 on the featured tint |
| `$textMuted` `#8898A8`          | 6.36                | 5.69                | 5.05                  | Not used below `$fontSizeXs`                           |
| `$cyan` `#2BE9E8`               | 12.46               | 11.16               | 9.91                  | 10.73 on `$cyanOverlay`; 8.65 on the philosophy tint   |
| `$violet` `#AD89E8` (icons)     | 6.73                | 6.03                | 5.35                  | 4.67 on the philosophy tint                            |
| `$success` `#5ED48A`            | 10.08               | 9.03                | 8.01                  |                                                        |
| `$warning` / `$error` / `$info` | 11.21 / 7.91 / 9.21 | 10.04 / 7.09 / 8.25 | 8.92 / 6.29 / 7.33    |                                                        |
| `$textOnPrimary` `#06222A`      |                     |                     |                       | 10.96 on `$cyan`, 12.50 on `$cyanHover`                |

Control outlines: the secondary button (`$textMuted`, 6.36) and the accent button (`$cyan`, 12.46) exceed the
3:1 non-text minimum; card borders are decorative. The focus outline is 2 px `$cyan` (12.46). The automated axe
scans (WCAG 2.2 A/AA rule sets) pass on every route. Recheck contrast for every new pairing.

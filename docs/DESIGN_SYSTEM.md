# Design system

**Status:** tokens and global styles (BUILD_ORDER_01), plus shared components, the application shell and
the bento grid (BUILD_ORDER_02), are implemented. See `COMPONENT_INVENTORY.md` for components and variants.

The approved overview references are in `docs/references/` (desktop and mobile, BUILD_ORDER_03). The homepage
and the shell were compared with them; see the BUILD_ORDER_03 report for the remaining, documented differences.
No new tokens were needed.

## Direction

A premium, dark emerald-and-charcoal modern bento grid. Keep the asymmetric bento layouts, charcoal
backgrounds, emerald and mint accents, subtle gradients, thin borders, consistent radii, clean
typography, large featured project cards and restrained micro-interactions.

Do not use: generic templates, excessive gradients, continuously animated backgrounds, unnecessary
glow, distracting animation, decorative logos, skill percentages, fake terminal navigation or clutter.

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

| Group       | Tokens                                                                                                     | Use                                                                  |
| ----------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Base colors | `$emerald` `$mint` `$forest` `$charcoal` `$white`                                                          | Build semantic tokens from these. Use them directly only as accents. |
| Backgrounds | `$background` `$surface` `$surfaceElevated`                                                                | Page, card and raised card                                           |
| Borders     | `$border` `$subBorder` `$borderHover` `$borderActive`                                                      | Default, subtle, hover, active or selected                           |
| Text        | `$textPrimary` `$textSecondary` `$textMuted` `$textOnPrimary`                                              | `$textOnPrimary` is for text on emerald or mint fills                |
| Semantic    | `$success` `$error` `$warning` `$info`                                                                     | Always pair with text or an icon, never color alone                  |
| Transparent | `$emeraldOverlay` `$emeraldGlow` `$surfaceOverlay` `$shadowColor` `$shadowColorStrong`                     | Tints, glow and overlays                                             |
| Gradients   | `$primaryGradient` `$surfaceGradient` `$featuredGradient` `$borderGradient`                                | Primary actions, cards, featured card, gradient borders              |
| Shadows     | `$shadowSmall` `$shadowMedium` `$shadowElevated` `$shadowOverlay` `$shadowEmeraldGlow`                     | Use sparingly                                                        |
| Focus       | `$focusOutline` `$focusOutlineOffset`                                                                      | Applied globally through `:focus-visible`                            |
| Spacing     | `$spacingXs` (4) to `$spacing3xl` (64)                                                                     | Margins, padding and gaps                                            |
| Radii       | `$radiusSmall` `$radiusButton` `$radiusCard` `$radiusLarge` `$radiusFull`                                  |                                                                      |
| Typography  | `$fontFamilySans` `$fontFamilyMono`, `$fontSize*`, `$fontWeight*`, `$lineHeight*`, `$letterSpacingEyebrow` | Geist for UI text, Geist Mono for technical content                  |
| Breakpoints | `$mobile` 640, `$tablet` 768, `$desktop` 1024, `$desktopLarge` 1280                                        | Always `min-width` (mobile first)                                    |
| Layout      | `$containerMaxWidth` `$navigationHeight` `$mobileNavigationHeight` `$cardGap` `$minimumTouchTarget`        |                                                                      |
| Motion      | `$transitionFast` `$transitionNormal` `$transitionSlow` `$transitionEase`                                  | Reduced motion is handled globally                                   |
| Layering    | `$zIndexNavigation` `$zIndexOverlay` `$zIndexDialog` `$zIndexTooltip`                                      | The only z-index values allowed                                      |

### Adding a token

Add a token only for a **shared** design decision: a new color, or a value used by several components.
Add it to `_vars.scss` in the matching group with a camelCase name, then list it here. Incidental
values (a specific grid placement or a one-off width) stay in the component stylesheet.

## Gradient borders

A gradient is not a valid `border-color`. Use two background layers with a transparent border:

```scss
.featuredCard {
  border: 1px solid transparent;
  border-radius: vars.$radiusLarge;
  background:
    vars.$featuredGradient padding-box,
    vars.$borderGradient border-box;
}
```

The first layer paints the card inside the border. The second layer shows through the transparent border.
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
- `Container` limits content to `$containerMaxWidth`, with `$spacingMd` side padding (`$spacingXl` from `$tablet`).
- Below `$desktop` the header holds only the identity and the contact action, and the primary
  navigation becomes a fixed bottom tab bar (`$mobileNavigationHeight`, icon and label, `$zIndexNavigation`)
  that respects `env(safe-area-inset-bottom)`. The body reserves the same space, so the bar never covers content.
- The active navigation link is an `$emeraldOverlay` pill in both forms (mint text in the tab bar, a
  `$borderHover` outline in the header). Header icons show from `$desktopLarge`, where they fit.
  `aria-current` also marks it, so color is not the only signal.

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

## Compact overview dashboard (BUILD_ORDER_03.2)

The overview fits one window without scrolling from 1440 × 900 and 1536 × 864 upward. Two tiers, both
spacing-only (no text leaves the type scale, nothing is hidden or clipped):

| Condition                                                       | Card vertical padding         | Grid gap             | Section heading spacing |
| --------------------------------------------------------------- | ----------------------------- | -------------------- | ----------------------- |
| `$desktopLarge` and wider                                       | `$spacingMd`                  | `$cardGap`           | `$spacingMd`            |
| `$compactDashboard` (also at most `$compactDashboardMaxHeight`) | `$compactCardPaddingBlock` 12 | `$compactCardGap` 12 | `$spacingSm`            |

Shared components keep their roomy defaults everywhere else. Each exposes one CSS custom property with
that default, which only the overview's `.dashboard` class sets:

| Component        | Custom property             | Default                                   |
| ---------------- | --------------------------- | ----------------------------------------- |
| `Card`           | `--card-padding-block`      | `$spacingMd`, `$spacingLg` from `$tablet` |
| `SectionHeading` | `--section-heading-spacing` | `$spacingLg`                              |
| `BentoGrid`      | `--bento-grid-gap`          | `$cardGap`                                |

Overview components also tighten their own internal gaps under `$compactDashboard`. From `$desktopLarge`
the illustration shows input and output side by side, the profile portrait column narrows to 24 %, and body
copy in the densest cards uses `$fontSizeSm`. The header is `$navigationHeight` (64 px) on every page; its
links keep the 44 px touch target.

## Overview grid (BUILD_ORDER_03)

From `$desktopLarge`: profile 6 · metrics 3 · tech stack 3, then experience 4 · featured project 8, then four
3-column cards. From `$desktop` to `$desktopLarge` the profile takes the full row, and metrics and tech stack
share the next. Tablet uses 3 + 3 pairs; mobile is one column in reading order.

## Print (BUILD_ORDER_07)

`$printBackground`, `$printText`, `$printMuted` and `$printBorder` are used only by `src/styles/_print.scss`: printed
pages are dark text on white with light rules, without the site header and footer. Components that must not split
across pages (positions, skill groups, qualifications) set `break-inside: avoid` in their own print rules.

## Contrast

Primary and secondary text tokens are intended to meet WCAG AA on `$background` and `$surface`.
axe found no contrast violations on the foundation page. Contrast must be rechecked for every
new text and background pairing (BUILD_ORDER_09).

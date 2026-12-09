# Portfolio V2 — design specification

**Status:** REVAMP_01 plan, resolved and implemented for the shared system, shell and Overview in REVAMP_02
(2026-12-02, branch `design/portfolio-v2`). Secondary screens follow in REVAMP_03.

**References.** `docs/references/v2/desktop/overview.png` (1672 × 941) is authoritative;
`docs/references/v2/mobile/overview.png` (852 × 1846) guides mobile; the other 17 images in `docs/references/v2/` are
approved directions (see its README). The V1 references stay unchanged. Owner instructions override inconsistent
mockup details (navigation items, contact copy, hamburger menu, illustrative people and numbers).

## 1. Reference measurements (Gate 0) and what was built

Measured on the 1672 × 941 desktop image (proportions, not CSS pixels).

| Property               | Reference                                                                                               | Implementation                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Content width, margins | x 73–1600: about 91 % of the width, about 4.3 % margins                                                 | REVAMP_02.1: fluid gutter `max(32px, 4.5vw)`, so 91.0 % from 1280 to 1680 px; capped at 1640 px (85.4 % at 1920) |
| Header                 | About 65 px; mark, divider, name and title; centered nav with cyan text and underline; outlined contact | 64 px + 1 px rule; initials mark from the profile name; same composition; `accent` button                        |
| Hero                   | Open (no card), about 25 % of the height                                                                | Open `<section>`                                                                                                 |
| Hero split             | Portrait about 22.5 %, introduction about 42 %, rule, metrics about 31 %                                | Hero 68 % (portrait ⅓ of it, so about 23 %) and metrics 32 %, separated by a vertical rule                       |
| Portrait               | Landscape, about 1.48 : 1, rounded and bordered                                                         | Stretches to the text height at ⅓ of the hero, so landscape; placeholder until a genuine photo                   |
| Headline               | About 36 px bold, two lines, one word in cyan                                                           | `$fontSizeHeadline` 2.25rem bold, `$lineHeightDisplay`; optional content-driven `headlineHighlight`              |
| Metrics                | Open 2 × 2, hairline rules, cyan outline icons, bold values                                             | `ProjectMetrics framed={false}`: open grid, `$subBorder` rules, 26 px cyan icons, `$fontSizeXl` bold             |
| Sidebar                | About 27 % of the content width: Core Skills above Experience                                           | 27fr of the grid; Experience grows to the main column's height                                                   |
| Featured project       | Text and illustration roughly 46 : 54, cyan star eyebrow, solid primary + text demo link                | `46fr 54fr`; cyan eyebrow; `DemoLink variant="link"`                                                             |
| Lower row              | Three roughly equal cards; philosophy violet-tinted                                                     | One equal column per card (0–2 projects + philosophy); `Card variant="tinted"`                                   |
| Card radius, borders   | About 14–16 px, 1 px subtle                                                                             | `$radiusCard` 14, `$radiusLarge` 16 (featured); `$subBorder`                                                     |
| Tags                   | Sans-serif pills on a darker fill                                                                       | `Tag`: sans-serif `$fontSizeSm` pill on `$surfaceElevated`                                                       |
| Timeline dots          | Cyan (latest), violet (earlier)                                                                         | Same, no glow                                                                                                    |
| Footer                 | Hairline, name left, links right with separators                                                        | Same; a compact 44 px row (the reference is taller, which the containment targets do not allow)                  |

## 2. Tokens

Implemented in `src/styles/_vars.scss`; values and contrast ratios in `docs/DESIGN_SYSTEM.md`. The palette is the
brief's starting palette unchanged, plus `$subBorder #243240`, `$borderHover #4A5D6E`, `$cyanHover #7FF2F1`,
`$textOnPrimary #06222A` and `$success #5ED48A` (green, its own hue, not the accent). Warning, error and info are
unchanged. Retired: `$emerald`, `$mint`, `$forest`, `$charcoal`, `$white`, `$emeraldOverlay`, `$emeraldGlow`,
`$shadowEmeraldGlow`, `$primaryGradient`, `$surfaceGradient`.

## 3. Typography and spacing

Geist only. Hero headline 2.25rem from `$desktopLarge` (2rem tablet, 1.5rem phone); featured title `$fontSize2xl`;
overview card headings `$fontSizeLg`; metric values `$fontSizeXl`; body `$fontSizeMd`/`$fontSizeSm`; eyebrows and
metadata `$fontSizeXs`–`$fontSizeSm`; navigation `$fontSizeMd` (desktop) and `$fontSizeXs` (tab bar). Spacing tiers
(regular, spacious, compact) are in `DESIGN_SYSTEM.md`.

## 4. Layout and containment

Grid areas and breakpoints are in `DESIGN_SYSTEM.md` ("Overview grid (V2)"). Measured on the production export with
the current placeholder content (Overview height vs. `main` client height, both in CSS px):

| Viewport    | Overview (+16 padding) | `main` | Scrolls        |
| ----------- | ---------------------- | ------ | -------------- |
| 2560 × 1440 | 1310                   | 1330   | No             |
| 1920 × 1080 | 950                    | 970    | No             |
| 1680 × 1050 | 920                    | 940    | No             |
| 1600 × 900  | 770                    | 790    | No             |
| 1536 × 864  | 734                    | 754    | No             |
| 1440 × 900  | 770                    | 790    | No             |
| 1366 × 768  | 769                    | 658    | Yes (accepted) |

From `$desktopLarge` the Overview's minimum height is the space between header and footer (less 4 px), and the
composition is centered in it, so the figures above are the window less 20 px wherever the content fits.

## 5. Mobile

Natural document scrolling with the fixed five-tab bar. Order: hero (portrait beside the text; actions stack when
both labels do not fit), metrics 2 × 2, Core Skills (wrapping pills with logos), Experience, featured project with
its illustration full width, supporting projects, philosophy. Text never shrinks to fit. The mockup's hamburger
menu, status bar and phone frame are not reproduced.

## 6. Intentional deviations from the reference

- Navigation: Overview, Case Studies, Demos, Writing, Résumé (the mockup shows Projects and Experience, not Demos).
  Contact: "Let's talk" from content (the mockup says "Get in touch").
- Eyebrow: the availability status from content (with its dot), not "Hi, I'm …".
- Portrait: the labeled placeholder until a genuine photograph is supplied; the generated portrait is not used.
- Metrics, employers, dates and project texts come from YAML (placeholders today); nothing from the mockup is copied.
- Featured illustration: the existing honest HTML `RedactionPreview` with its caption, not the mockup screenshot.
- Supporting project cards show a status badge and at most two technologies. Since REVAMP_02.1 each shows the
  project's optional `icon` from `projects.yaml` (a fixed set of Lucide icons), as in the reference.
- Core Skills has a "View all skills" action (mobile reference); Experience keeps its action at the bottom
  (desktop reference). The philosophy card keeps its owner-controlled link.
- Verified metrics show a check badge (label as tooltip and accessible name) instead of a text badge, so the
  open 2 × 2 grid keeps its proportions.
- Footer links show "Link not yet available" until real URLs are configured; GitHub and LinkedIn have no brand
  icons (lucide-react has none, and no logo dependency was added).
- Core Skills logos (owner addendum, not pictured) are supported but not shipped; see `TECHNOLOGY_LOGOS.md`.

## 7. Secondary screens (REVAMP_03, implemented 2026-12-09)

Every secondary page opens with the same introduction: an optional back link, a small cyan section label from
content (`PageHeader sectionLabel`, e.g. "Case studies"), the h1 and a lead. Reading pages stay readable, media pages
stay media-first, and nothing is wrapped in a card that does not need one.

| Screen                        | Composition                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Case studies `/projects`      | Label, title, lead; existing category filters; the featured project card with its feature previews (`FeatureShowcase`, `MediaLightbox`); the project grid, with each project's icon as on the Overview                                                                                                                                                       |
| Case study `/projects/[slug]` | Header beside the project's media from `$desktopLarge` (confirmed previews, else the illustration, else an honest placeholder); then the reading column (evidence, architecture, Markdown sections marked by a slim cyan bar) with a sticky rail: a "Project details" card (technologies, categories, repository and demo links) above the table of contents |
| Demonstrations `/demos`       | Label, title, lead; media-first card grid (poster or honest placeholder, title, availability, project, duration)                                                                                                                                                                                                                                             |
| Demonstration `/demos/[slug]` | Label and back link; the media workspace kept from V1 (media about two thirds, a "Recording details" card and the walkthrough beside it), transcript and related recordings below                                                                                                                                                                            |
| Writing `/writing`            | Label, title, lead; featured article, then the others in two columns                                                                                                                                                                                                                                                                                         |
| Article `/writing/[slug]`     | Header; draft notice first in the reading column; rail with an "Article details" card (topics, dates, project) above the table of contents; related articles below                                                                                                                                                                                           |
| Résumé `/resume`              | Label "Résumé", name, introduction, availability; PDF download (or its honest absence) and contact; experience as one document surface beside an open skills, education and projects column; print unchanged                                                                                                                                                 |
| Contact `/contact`            | Label, title, lead; each contact method as a row with an icon tile; availability in the violet-tinted card; links to the résumé and case studies                                                                                                                                                                                                             |
| 404                           | Open and centered: a large cyan code, the title, the message and the two recovery actions                                                                                                                                                                                                                                                                    |

### Intentional deviations from the secondary references

- No invented statistics (case study counts, tests passing, "< 10 ms"), employers, dates, contact details, article
  dates, reading times or product screenshots: only validated content and genuine assets.
- Not built: search (catalog), extra filters (writing topics rail), bookmarks, "Key takeaways" and "Lessons learned"
  boxes outside Markdown, a contact form, a DOCX download, "Live demo" links, breadcrumbs beyond the back link.
- Demonstration detail keeps the V1 media workspace (media beside details) instead of the reference's left rail of
  all demonstrations: with three planned demonstrations the rail would duplicate the catalog. Related recordings of
  the same project remain below.
- Case study sections are Markdown sections with a heading bar, not one bordered row per section, so long-form text
  keeps one reading measure.
- Résumé: no separate "Résumé at a glance" box; the existing skills, education and projects column fills that role
  with real content. Contact: no "Also find me on" tiles; the existing "Learn more first" actions remain.
- Brand icons (GitHub, LinkedIn): lucide-react has none and no dependency is added; contact rows use a mail or
  link icon.
- The decorative glow and arcs of the references are not reproduced (README precedence).

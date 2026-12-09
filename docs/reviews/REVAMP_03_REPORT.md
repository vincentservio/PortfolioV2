# REVAMP_03 — Secondary screen V2 implementation: report

Branch `design/portfolio-v2` (on `894fc7c`, with the accepted, uncommitted REVAMP_02.2 and 02.3 work). Not committed,
pushed, merged or deployed. REVAMP_04 not started. ScriptBoard not touched.

## 1. Baseline (before any change)

`pnpm check` exit 0: Vitest 471 / 471; Playwright 199 passed, 2 skipped (lightbox tests: no real screenshot), Windows
prefetch expected failure annotated. Matches the reported state. Checksums of the 26 files in `content/` and `public/`
recorded first.

## 2. References inspected

All 7 desktop and the mobile projects, project-detail, résumé and contact references, plus `docs/references/v2/README.md`
and `design-v2/DESIGN_SPEC.md`. Common pattern: small cyan section label, large title and lead, then a page-specific
body (filters + card grid; reading column + side rail; media-first cards; document + side column; contact rows +
status card; centered 404). The references also contain illustrative statistics, screenshots, a contact form, DOCX,
bookmarks, search and topic filters, which the README and the owner's rules exclude.

## 3. The nine screens

| Screen | What changed |
| --- | --- |
| Case studies | Section label; existing filters; featured card with `FeatureShowcase` (unchanged component); project cards now show their content icon, as on the Overview |
| Case study | Header beside the media from 1280 px (confirmed previews → illustration → honest placeholder); reading column (evidence, architecture, Markdown with a slim cyan section bar); sticky rail: "Project details" card (technologies, categories, repository, demo) above the table of contents |
| Demonstrations | Section label; existing media-first card grid |
| Demonstration | Section label; V1 media workspace kept (media about two thirds); details card titled "Recording details"; walkthrough, transcript, related unchanged |
| Writing | Section label; featured article and two-column list unchanged (no filter exists, none added) |
| Article | Section label; draft notice opens the reading column; rail: "Article details" card (topics, dates, project) above the table of contents |
| Résumé | "Résumé" as the section label; experience as one document surface beside the open skills, education and projects column; PDF download / honest absence unchanged; print drops the surface's frame |
| Contact | Section label; each method a row with an icon tile and its destination as the link text; availability in the violet-tinted card; "Learn more first" unchanged; no form |
| 404 | No card: centered large cyan code, title, message, the same two actions |

All copy is YAML: new keys `catalog.eyebrow` / `caseStudy.eyebrow` / `caseStudy.detailsTitle` (projects),
`catalog.eyebrow` / `detail.eyebrow` / `detail.detailsTitle` (demos), `catalog.eyebrow` / `article.eyebrow` /
`article.detailsTitle` (writing), `eyebrow` (contact), `showcase.recordingLabel` (projects), each in its schema.

## 4. Components

Reused: `PageHeader`, `ArticleLayout`, `TableOfContents`, `MarkdownArticle`, `FactList`, `Card` (incl. `tinted`),
`StatusBadge`, `Tag`, `ButtonLink`, `DemoLink`, `DemoMedia`, `DemoCard`, `ArticleCard`, `ProjectCard`,
`FeaturedProject`, `FeatureShowcase`, `MediaLightbox`, `MediaPlaceholder`, `RedactionPreview`, `ProjectMetrics`,
`ArchitectureDiagram`, `ContactMethods`. **No new component.** Extended: `PageHeader` (`sectionLabel`), `FactList`
`stacked` (values wrap under the name), `ContactMethods` (icon tile), `ArticleLayout` rail width 240 → 288 px,
`MarkdownArticle` section heading bar. No dependency, no client component added.

## 5. ScriptBoard case study

Slug unchanged. Its media is the same confirmed previews as the featured card (App UI, Sanitizer) with the
expandable screenshot behavior once real images exist; Smart Paste and Favorites stay `unconfirmed` and appear
nowhere as features. The nine intended Markdown sections exist as "To be written" drafts under the page's draft badge,
so no unconfirmed capability reads as finished. No sanitizer evidence exists in the portfolio yet, so none was
changed; the evidence and architecture sections render as before.

## 6. Media

Unchanged behavior, verified: native `<video controls preload="metadata">`, GIF on request, captions, honest
placeholders without controls, no autoplay. `MediaLightbox` dialog tests pass with synthetic images (completed
scenario). The preview's recording link now has its own label ("Watch this feature"), so it never shares the card's
"Watch the recording" name; found by the existing demo-link test in the completed scenario.

## 7. Responsive

Secondary desktop pages scroll inside `main`; header and footer fixed. Phones scroll naturally with the five-tab bar.
No horizontal overflow on any route at 390 and 320 px (capture check and `responsive.spec.ts`). Rails stack before
the content on phones (details, then contents).

## 8. Overview regression

Not redesigned. Geometry identical before and after: `main` 868 / 790 at 1440 × 900, 970 / 970 at 1920 × 1080; all
revised containment tests pass (four sizes fit, 1536 × 864, 1440 × 900, 1366 × 768 scroll). The only Overview source
change is the preview recording label (not rendered with the owner's content). Screenshots differ byte-wise only by
the animated particle background.

## 9. Owner content

`profile`, `metrics`, `experience`, `skills`, `socials`, `qualifications`, `articles`, `demos`, case studies and
articles are unchanged by this phase; only interface labels were added to four copy files. Each synthetic scenario
swapped `content/` and `public/` from a verified backup; afterwards all 26 files matched the intended checksums.

## 10. Intentional deviations

Listed in `design-v2/DESIGN_SPEC.md` §7: no invented statistics, screenshots, dates or reading times; no search,
writing topic rail, bookmarks, takeaways boxes, contact form, DOCX or live demos; demonstration detail keeps the
media workspace instead of a left rail of all demonstrations; case study sections stay Markdown with a heading bar
rather than one bordered row each; no brand icons (no dependency); no decorative glow or arcs; page background stays
the Overview's near-black.

## 11. Files

Source: `PageHeader` (tsx, scss), `projects/page.tsx`, `projects/[slug]/page.tsx` + scss, `ArticleLayout.module.scss`,
`MarkdownArticle.module.scss`, `FactList.module.scss`, `demos/page.tsx`, `demos/[slug]/page.tsx` + scss,
`writing/page.tsx`, `writing/[slug]/page.tsx` + scss, `resume/page.tsx` + scss, `contact/page.tsx` + scss,
`ContactMethods` (tsx, scss), `not-found.tsx` + scss, schemas `projects.ts`, `demos.ts`, `writing.ts`,
`professional.ts`, `app/page.tsx`. Copy: `projects.yaml`, `demos.yaml`, `writing.yaml`, `contact.yaml`. Tests:
`contentScenarios.test.tsx` (+3), `layout-refinement.spec.ts`. Docs: `DESIGN_SPEC.md`, `COMPONENT_INVENTORY.md`,
`ACCEPTANCE_CRITERIA.md`, `REVAMP_BUILD_ORDER.md`, `OWNER_CONTENT_GUIDE.md`. **Dependencies added: none.**

## 12. Accessibility

One h1 per page (`PageHeader`); rail cards are `section`s named by their h2; contents `nav` named; section labels
are text; contact links keep the destination as the accessible name; icon tiles decorative; 44 px targets; focus
outline unchanged. axe (WCAG 2.2 A/AA) passes on every route in all three content sets. No screen-reader session.

## 13. Automated results (final run)

| Check | Result |
| --- | --- |
| `pnpm check` (owner content) | **exit 0**: Vitest **474 / 474**; Playwright **199 passed, 2 skipped** (lightbox: no real screenshot), prefetch expected failure annotated |
| Completed scenario, full desktop suite | **186 passed**, prefetch expected failure annotated |
| Focused scenario, full desktop suite | **170 passed, 11 skipped** (tab and lightbox tests need several previews or a screenshot), prefetch expected failure annotated |
| `pnpm content:release-check` | exit 1 (expected): 59 placeholders, 3 draft articles |
| `pnpm audit` | exit 1: 4 advisories, all in dev tooling (`cross-spawn` via `eslint`: 1 critical, 2 high; `minimatch` via `eslint-config-next`: 1 low). Previously 1 critical; the others are new advisories, `package.json` and the lockfile are unchanged. Not resolved here, as instructed |

Test changes: one V1 assertion superseded and rewritten ("the table of contents starts level with the facts" → "facts
first in the same rail column as the contents, beside the reading column, contents in the first window"); the phone
order test is unchanged. A class collision (`media`) broke the demo-workspace tests' class lookup; the new class was
renamed (`heroMedia`), the tests are untouched. One scenario test now uses the preview's own recording label.

## 14. Static export

113 files; no synthetic image, fixture text or `images/projects/`; private-evidence and static-server specs pass.

## 15. Evidence

`docs/screenshots/revamp-03/` (git-ignored): `before/` (1440 × 900, 390 × 844), `after/` (owner content: every screen
at 1440 × 900, 1920 × 1080, scrolled 1440 states, 390 × 844, 390 and 320 full page), `completed-content-SYNTHETIC/`,
`focused-content-SYNTHETIC/`, `reference-comparisons/` (18: reference beside implementation, desktop and mobile).
Source: `REVAMP_03_SOURCE_REVIEW.md`. Package: `docs/reviews/REVAMP_03_REVIEW.zip`.

## 16. Limitations

- With today's content most bodies are placeholders ("To be written"), planned recordings and draft articles, so the
  pages look sparse until real content and assets are added; the synthetic sets show the filled states.
- The synthetic demonstration poster is a text file standing in for an image, so it renders as a broken image in the
  synthetic screenshots only.
- Brand icons are generic (no dependency added); the page background stays near-black rather than the references'
  navy gradient.

## 17. Verdict

Ready for owner review: all nine secondary screens use the shared V2 composition with genuine content, the Overview
is unchanged, all automated checks pass apart from the expected release check and the pre-existing dependency audit.

# Pre-BUILD_ORDER_08 — Complete application visual audit

Prepared 2026-11-25 for the owner and reviewer before BUILD_ORDER_08 (mobile and visual refinement) is
authorized. **Read-only:** no application logic, styling, content or component was changed for this audit.

## 1. Environment

| Item           | Value                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| Build          | The existing production static export in `out/`, built 2026-11-25 23:09, after the last source or content change (23:06). Not rebuilt. No test fixtures present. |
| Server         | `pnpm serve:export` (the repository's static test server) on port 3100                                    |
| Browser        | Playwright's bundled Chromium, device scale factor 1. Mobile captures use `isMobile` and touch emulation  |
| Content        | Normal development placeholder content. Nothing injected; no styles changed                               |
| Not covered    | Firefox, Safari, real devices, high-DPI rendering, browser zoom other than the fallback tests already in the suite |

## 2. Screenshot inventory

All under `docs/screenshots/pre-build-order-08/` (32 screenshots plus 2 contact sheets).

| Screen                        | Route                                              | Desktop 1440 × 900       | Mobile 390 × 844 (viewport) | Mobile full page              |
| ----------------------------- | -------------------------------------------------- | ------------------------ | --------------------------- | ----------------------------- |
| Overview                      | `/`                                                | `desktop/overview.png`   | `mobile/overview.png`       | `mobile-full/overview.png`    |
| Case studies catalog          | `/projects`                                        | `desktop/projects.png`   | `mobile/projects.png`       | `mobile-full/projects.png`    |
| Case study (featured)         | `/projects/clipboard-security-sanitizer`           | `desktop/project-detail.png` | `mobile/project-detail.png` | `mobile-full/project-detail.png` |
| Demonstrations catalog        | `/demos`                                           | `desktop/demos.png`      | `mobile/demos.png`          | —                             |
| Demonstration                 | `/demos/clipboard-security-sanitizer-walkthrough`  | `desktop/demo-detail.png` | `mobile/demo-detail.png`   | `mobile-full/demo-detail.png` |
| Writing catalog               | `/writing`                                         | `desktop/writing.png`    | `mobile/writing.png`        | —                             |
| Article (featured)            | `/writing/utf8-boundary-failures`                  | `desktop/article-detail.png` | `mobile/article-detail.png` | `mobile-full/article-detail.png` |
| Résumé                        | `/resume`                                          | `desktop/resume.png`     | `mobile/resume.png`         | `mobile-full/resume.png`      |
| Contact                       | `/contact`                                         | `desktop/contact.png`    | `mobile/contact.png`        | —                             |
| 404                           | `/this-page-does-not-exist`                        | `desktop/not-found.png`  | `mobile/not-found.png`      | —                             |

Additional (`additional/`): `overview-1920x1080.png`, `overview-1536x864.png`, `overview-1366x768.png`,
`project-detail-scrolled.png`, `article-detail-scrolled.png`, `resume-scrolled.png`.

Contact sheets: `desktop-contact-sheet.png` (ten desktop screens at 50 %, labeled) and `mobile-contact-sheet.png`
(ten mobile screens at 100 %, labeled), composed in the existing Playwright Chromium from the untouched screenshots.

**Full-page mobile captures** draw the fixed bottom tab bar where the viewport ended when the capture started
(part-way down the image). That is an artifact of full-page capture; the viewport captures show its real position.

### Measured shell behavior

| Check                                       | Result                                                                                       |
| ------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Desktop shell, all ten screens at 1440 × 900 | Header 0–65 px and footer 855–900 px on every route; `window.scrollY` 0; main is the scroller |
| Internal scrolling                          | Case study scrolled to 1413 px, article to 711 px, résumé to 564 px inside main; header and footer unchanged before and after |
| Overview                                    | Fits at 1920 × 1080 (main 970/970) and 1536 × 864 (754/754); scrolls 152 px at 1366 × 768 (810/658), the accepted limitation |
| Other routes at 1440 × 900                  | Catalog scrolls 27 px, 404 scrolls 126 px, case study, demo, article and résumé scroll as long pages; demos, writing and contact fit |
| Mobile (390 × 844)                          | Every route uses page scrolling (`overflow-y: visible`); tab bar fixed at the bottom          |
| Horizontal overflow                         | None on any of the 26 measured captures                                                       |
| One h1                                      | Every route, including the 404                                                               |
| Console                                     | 126 errors in total, every one "Failed to load resource: 404" for Next.js link-prefetch files (`/<route>/__next.<segment>.txt`), plus the intended 404 document. This is the known prefetch finding; nothing new |

## 3. Visual findings

Severity: **High** = visible defect a visitor would notice; **Medium** = clear quality or consistency problem;
**Low** = polish. "Placeholder" marks items that are caused by placeholder content, not by the layout.

| #  | Severity | Screen(s)                     | Finding                                                                                                                                                                                                       | Kind |
| -- | -------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| V1 | High     | 404 (desktop and mobile)      | The 404 is Next.js's **default** not-found page, not a custom one: white background, unstyled "404 \| This page could not be found." The default page's light styles also make the header name ("Your Name") white on white, i.e. invisible. No navigation back is offered beyond the header. The custom 404 is already planned BUILD_ORDER_08 scope (`not-found.tsx`). | Defect |
| V2 | Medium   | Case study, demo, article, résumé | Large empty band between the page summary and the first block (facts, illustration) — about 80 px at desktop — from `PageHeader`'s bottom padding plus the page gap. Most visible on the case study and demo pages. | Layout |
| V3 | Medium   | Case study (desktop)          | The "On this page" column starts only beside the evidence section, below the illustration, so the right side of the first screen is empty and the table of contents is not visible on arrival. | Layout |
| V4 | Medium   | Demonstration (desktop)       | The page is capped at 960 px, so at 1440 px the right ~40 % of the window is empty while the placeholder frame dominates the first screen. Partly placeholder (a real recording or poster would fill the frame). | Layout / Placeholder |
| V5 | Medium   | Case studies catalog (desktop) | Two project cards in a three-column grid leave the third column empty. In the AI Resume Workspace card the arrow wraps onto its own line below the status badge (long title + badge do not fit one row). | Layout |
| V6 | Low      | Contact (desktop)             | Content is capped at 1100 px and the two cards stop short of the right edge, so the page looks left-weighted next to the full-width header and footer. | Layout |
| V7 | Low      | Résumé (desktop)              | In wide experience rows the date sits at the far right, visually detached from its role title. | Layout |
| V8 | Low      | Mobile: overview, writing, article | Long words break at their hyphen in large headings ("Your one-\|sentence", "Debugging UTF-\|8"). | Typography |
| V9 | Low      | Mobile tab bar                | "Case Studies" wraps to two lines while the other labels use one, so the tab labels are not aligned. | Layout |
| V10 | Low     | Mobile footer                 | The three social links stack as tall rows (each a 44 px target) with "Link not yet available", making the footer much taller than the content above it on short pages. Partly placeholder. | Layout / Placeholder |
| V11 | Low     | All                           | Status and availability badges use the monospace tag style ("Availability status", "Recording planned"), while eyebrow labels use uppercase sans-serif. Consistent within each kind, but two label styles sit side by side on the résumé and detail headers. Subjective. | Consistency |
| V12 | Info    | Overview, résumé, contact     | Placeholder text drives several proportions (equal-looking "Job Title" rows, "—" metrics, "Not available yet" contact rows). Re-check density once real content exists. | Placeholder |

Consistent and working well: emerald/charcoal palette, gradient borders on featured cards only, card radii and
borders, header and footer alignment across all routes, the active navigation pill (desktop and mobile), section
heading hierarchy, honest placeholder and draft states, and no horizontal overflow anywhere.

Not inspected visually: keyboard focus appearance on each screen (covered by existing automated tests, not
captured here), and print (captured in BUILD_ORDER_07).

## 4. Source review (read-only)

| #  | Severity | Finding                                                                                                                                                                                       | Where |
| -- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| S1 | Medium   | `loadContent.ts` (523 lines) now holds the registry, every loader, Markdown validation, cross-file reference checks, media and résumé file checks and release helpers. Still readable, but it has several responsibilities; a split (for example Markdown reading and reference checks into their own modules) would help a new contributor. | `src/lib/content/loadContent.ts` |
| S2 | Medium   | `schemas.ts` (860 lines) holds every schema and type. Same observation: correct and commented, but long. Splitting by area (copy, projects, demos, articles, professional) is a straightforward option. | `src/lib/content/schemas.ts` |
| S3 | Low      | The stretched-link card pattern (`position: relative` card, `.link::after { inset: 0 }`, hover border) is repeated in three components. | `ProjectCard`, `DemoCard`, `ArticleCard` `.module.scss` |
| S4 | Low      | Page-level "facts" lists (`.facts`, `.fact`, `.factTerm` with `min-width: 110px`) and the eyebrow stack (back link + badges) are repeated across detail pages. | `projects/[slug]`, `demos/[slug]`, `writing/[slug]` page modules |
| S5 | Low      | Uppercase eyebrow styling (`letter-spacing: 0.08em; text-transform: uppercase`) appears 6 times; the letter-spacing is a repeated literal rather than a token. | ProfileHero, FeaturedProject, ArticleCard, TableOfContents, MarkdownArticle, résumé page |
| S6 | Low      | Availability tone (`isOpenToOpportunities ? "success" : "neutral"`) is computed in two routes; the label is shared correctly. | `resume/page.tsx`, `contact/page.tsx` |
| S7 | Low      | Detail routes are 147–187 lines (case study 187). They are cohesive compositions, near the 150-line review threshold in ENGINEERING_STANDARDS. | `src/app/**/[slug]/page.tsx` |
| S8 | Low      | Test helpers repeated: `WCAG_TAGS` in 5 specs, `measureShell` in 4. | `tests/e2e/*.spec.ts` |
| S9 | Info     | One justified `as Content` cast in `formatContentForDisplay` (documented) and two explained ESLint disables (`media-has-caption`, `no-noninteractive-tabindex`). | `placeholders.ts`, `DemoMedia.tsx`, `MarkdownArticle.tsx` |

Confirmed good: only two client components (`PrimaryNavigation`, `ProjectCatalog`) and one hook (`useState`);
routes load content and components take typed props; no inline styles; no color literals outside `_vars.scss`;
short-form copy from YAML; static export with `generateStaticParams` and `dynamicParams = false` on every
dynamic route; private evidence stripped at the loader. None of S1–S8 is a defect; they are maintainability notes.

## 5. Content completion inventory

From `pnpm content:release-check` (exit 1, expected): **119 placeholder values and 3 draft articles**.
Everything below is release-blocking unless marked optional. Nothing has been filled in or marked verified.

| Group                          | File                                                     | Open items | What is needed |
| ------------------------------ | -------------------------------------------------------- | ---------- | -------------- |
| Profile                        | `content/data/profile.yaml`                              | 9          | Name, professional title, headline, introduction, availability label, portrait (file and description), engineering philosophy, role preferences (optional: delete the list instead) |
| Site metadata                  | `content/copy/common.yaml`                               | 3          | Page title, title template, site description |
| Professional experience        | `content/data/experience.yaml`                           | 16         | Total (optional: delete), and for each of 2 positions: role, organization, start, end, summary, description, accomplishments |
| Technical skills               | `content/data/skills.yaml`                               | 12         | Six grouped skills and the same six in the overview selection |
| Education and qualifications   | `content/data/qualifications.yaml`                       | 3          | One education record (qualification, institution, year); optional: delete it. Certifications are empty |
| Contact destinations           | `content/data/socials.yaml`                              | 3          | GitHub URL, LinkedIn URL, email address (or delete a link you do not want) |
| Project metadata               | `content/data/projects.yaml`                             | 12         | Confirm each project (`claimStatus` × 3) and replace the featured project's draft architecture outline (caption and 4 stages) |
| Engineering metrics            | `content/data/metrics.yaml`                              | 12         | Value, label and claim status for each of 4 metrics (or remove a metric) |
| Project case studies           | `content/case-studies/*.md`                              | 20         | Sanitizer 11, AI Resume Workspace 5, ResponseLab 4 section paragraphs |
| Recorded demonstrations        | `content/data/demos.yaml`                                | 6          | Three summaries and the sanitizer's three walkthrough steps. Recordings themselves are optional: a demo may stay `planned` |
| Technical articles             | `content/data/articles.yaml`, `content/articles/*.md`    | 3 + 20, 3 drafts | Three summaries, 20 article paragraphs, then publish (with real `publishedOn`) or delete each draft |

**Optional enhancements (not release-blocking):** a résumé PDF (`profile.yaml` → `resumeFile`), demo recordings and
posters, certifications, a real portrait photograph is required only if the `portrait.src` placeholder is kept (it can
be replaced by a real file), evidence links or private evidence notes for claims you choose to mark verified.

## 6. Deferred QA findings

| Finding                                              | Status                                                         | Owner phase |
| ---------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| MP4/H.264 playback                                   | Not verified (WebM verified once in Chromium)                  | 09          |
| Firefox and Safari media playback                    | Not verified                                                   | 09          |
| Real-browser GIF behavior                            | Component test only                                            | 09          |
| Reduced-motion behavior                              | Global CSS rule exists; not verified per feature               | 09          |
| Synchronized captions for recordings with audio      | Supported (`<track>`); no real recording yet                   | 09          |
| Occasional copy-lint test timeout                    | Seen once under load (5.4 s vs 5 s); passes alone and in full runs | 09       |
| PDF validation and real résumé download              | Validation automated; download verified once with a test PDF    | 09          |
| Print with complete professional content             | Verified with placeholder content only                         | 09          |
| Static route prefetch 404 requests                   | Present on every page (see §2); navigation unaffected          | 10          |
| Final visual comparison against approved references  | Only the Overview has references; other screens unverified     | 09          |

## 7. Recommended refinements and suggested BUILD_ORDER_08 scope

**Must (defects):**

1. V1 — custom `not-found.tsx` in the site's design (dark surface, page heading from YAML, links back to Overview
   and Case Studies), so the header and footer render as on every other page.

**Should (layout quality, all within the existing component system):**

2. V2 — reduce the gap between the page header and the first block on detail pages (page-level, without changing
   `PageHeader` globally, as done for the back link in BUILD_ORDER_05).
3. V3 — let the case study's table of contents start at the top of the reading area (or move the illustration into
   the reading column) so it is visible on arrival.
4. V4 / V6 — revisit the maximum widths of the demo and contact pages so they use the desktop window consistently
   with the other detail pages.
5. V5 — make the catalog grid adapt to the number of cards (no empty column) and keep the card arrow on the title row.
6. V9 — keep mobile tab labels on one line (or allow every label two lines consistently).

**Could (polish):**

7. V7, V8, V10, V11 — date alignment on the résumé, hyphen-aware heading wrapping, a compact mobile footer, and one
   consistent small-label style.
8. S3–S5 — consolidate the repeated stretched-link, facts and eyebrow styles (only if done alongside the visual work;
   no refactor for its own sake).

**Out of scope for BUILD_ORDER_08:** filling professional content (owner), cross-browser media QA (09), deployment
and the prefetch 404s (10), and S1/S2 module splits unless the reviewer wants them.

## 8. Limitations

- Chromium only, at device scale factor 1; no Firefox, Safari, real phones, or high-DPI checks.
- Placeholder content shapes many proportions; visual judgments should be repeated with real content.
- No approved references exist for any screen except the Overview, so other screens were judged against the
  established design system, not a reference.
- Keyboard focus appearance was not captured screen by screen; the existing automated tests cover visible focus.
- The contact sheets were rendered by composing the screenshots in Chromium; they are scaled copies (desktop 50 %),
  and the original screenshots are unchanged.

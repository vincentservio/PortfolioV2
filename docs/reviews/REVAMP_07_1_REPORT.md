# REVAMP_07.1 — Approved "All topics" Engineering practices, résumé refinement and print verification

**Date:** 2026-12-17. **Branch:** `resume_techskills`, HEAD `f5ad6c1` ("resume techskills update"). Nothing
committed, pushed, merged or deployed. ScriptBoard not touched. No dependency added or changed. Screenshots and
measurements: `docs/screenshots/revamp-07-1/` (git-ignored). Package: `docs/reviews/REVAMP_07_1_REVIEW.zip`.

## 1. Repository status and baseline

- Start: branch `resume_techskills` at `f5ad6c1`, clean except the untracked reference folder
  `docs/references/v2/revamp-07-1-all-topics/` (the brief, the prototype and the Lucide licence; left untouched).
- Checksums of all 90 files in `content/` and `public/` were recorded before any edit.
- Baseline, run to completion before any source edit:

| Command                      | Exit | Baseline result                                                                 |
| ---------------------------- | ---- | ------------------------------------------------------------------------------- |
| `pnpm content:validate`      | 0    | 20 files valid, 59 placeholders                                                 |
| `pnpm check`                 | 1    | Stopped at `format:check`: the two **untracked reference files** are not Prettier-formatted |
| — remaining `check` steps, run one by one | 0 | lint, stylelint, typecheck pass; Vitest 566 / 566; build; Playwright 273 passed, 4 skipped |
| `pnpm test:e2e:browsers`     | 0    | 502 passed, 13 skipped                                                          |
| `pnpm audit`                 | 0    | No known vulnerabilities                                                        |
| `pnpm content:release-check` | 1    | 59 placeholders, 3 draft articles (expected)                                    |

Apart from the reference files, the numbers match the REVAMP_07 report exactly. "Before" screenshots, the
Experience positions and the print reproduction were taken from a copy of this baseline export.

## 2. Reference inspection

`All-topics.html` was opened in Chromium and each of its eight states captured (`reference/` in the package).
Taken from it: the heading; two permanent rows of four unboxed topic labels over a hairline; the selected label in
cyan on a subtle tint with a fine outline, inset from its cell; three rows per topic, text left and a small
blue/cyan line drawing over a faint dot grid right; rows sized by intrinsic grid tracks shared by every state,
inactive rows kept in layout with `visibility: hidden`, `inert` and `aria-hidden`; drawings simplified then
dropped as the card narrows. **Not taken:** the prototype's code, its colours as literals (mapped to tokens), its
live region (not needed: `aria-pressed` is announced on the focused button), and every professional claim in its
copy ("at FanDuel", "Used Datadog…", "Built shared UI components so teams could…", "Mentored and trained two
engineers at FanDuel", "Applied code review feedback…", "Supported infrastructure for Node.js and Python
services", the invented summaries of the AI and Architecture rows). All visible text comes from the existing
records.

## 3. The print defect: reproduction and causes

REVAMP_07's packaged PDF (`docs/screenshots/revamp-07/print/resume-print-letter.pdf`) shows dark screen UI, the
bottom navigation on every page, the skip link, logo credits, faint skills and only the selected panels.

1. **Reproduced with the same workflow.** REVAMP_07's capture script (`capture-after.cjs`, still on disk) took a
   print-media screenshot, then called `page.emulateMedia({ media: "screen" })` and **then** `page.pdf()`. Re-run
   on the baseline export, it produces a PDF whose text is identical to the packaged one (same `pdftotext`
   checksum). So the white "print media" screenshot and the dark PDF came from different media: the archived PDF
   was an **incorrect capture** of the screen design. The right file went into the archive; it was the wrong
   capture.
2. **The print CSS was also wrong.** A real print-media Letter PDF of the baseline (8 pages, in the package) is
   white but still broken:
   - **Invisible categories.** Panels hidden on screen are displayed only in print and restart their
     `panel-appear` fade, so Chromium printed them at opacity 0: their text is in the PDF but not visible. Only
     the selected panel had finished fading, hence "only the selected panels". (`CategoryBrowser.module.scss`.)
   - **Dark page canvas.** `_print.scss` set the white background on `html`, but `globals.scss` sets `html { background }`
     later with the same specificity, so the screen's black won: dark page margins and a black final page.
   - **Skip link on every page** (a fixed element, not hidden in print).
   - **Blank space:** each position was `break-inside: avoid`, which pushed Experience to page 2 and left most of
     page 1 empty; the 64 px reserved for the phone navigation added a blank last page (a Letter page is
     narrower than 1024 px).
   - Practice dividers printed in the dark screen colour (a module rule outranked the print override).
3. **Corrected at the smallest responsible layer:** `:root` instead of `html` in `_print.scss`; `animation: none`
   in print on the panel that fades; `display: none` in print on the skip link; positions may break between
   paragraphs (heading kept with its first lines, a single accomplishment never split, and the position printed
   as a block because Chromium overlapped grid rows across the break); no navigation padding in print; print
   border colour on practice dividers. Fonts were already ready; no animation runs in print now (checked).

Print acceptance is in section 14.

## 4. Engineering practices: eight direct topics

- **Controls:** the exact heading, then a `role="group"` named "Engineering practices categories" holding eight
  native `<button type="button" aria-pressed>`: Highlights, Frontend, Architecture, Testing / DevOps, AI,
  Analytics, Team. Every topic is one click, tap or Enter/Space. No dropdown, carousel, counter, accordion or
  scroll. Highlights opens by default (`defaultTopic`). Logic uses ids only.
- **Accessible names:** a button whose full name differs from its label gets it as `aria-label`: Frontend →
  "Frontend UI", Testing → "Quality & testing", AI → "AI & automation", Analytics → "Product analytics",
  Team → **"Team collaboration"** (decision 1, section 19). The schema requires the name to contain the label
  (WCAG 2.5.3 Label in Name).
- **Look:** labels `$textSecondary`, unboxed; selected cyan with `$topicSelectedBackground` and a 1 px
  `$topicSelectedBorder` inset from its cell; hover tint only on hover-capable pointers; forced colours add an
  underline. The weight never changes, so no column moves. Columns are `repeat(4, minmax(0, auto))`: each as wide
  as its longest label plus an equal share, which keeps four columns at 320 px; labels step to 12 px below
  22.5rem; two columns only below 14rem (enlarged text), in every state alike. Buttons are ≥ 44 px tall.
- **Rows:** three per topic. Title (`h3`), optional summary, optional supporting terms (a quiet blue list with
  middle dots that screen readers skip), and a drawing in a 23 % column (≤ 6.5rem; 21 % below 22.5rem; none below
  15rem). Hairlines between rows, `$spacingMd` padding, 16 px sidebar card padding. No card per row, no pills, no numbers.
- **Stability (hard criterion):** all eight topics are rendered at once into one grid; each topic is a
  `<ul>` spanning every row track with `grid-template-rows: subgrid`, so the three row tracks are sized by the
  tallest row in that position across all topics. Inactive topics stay laid out with `visibility: hidden`, plus
  `inert` and `aria-hidden`. No fixed height, clipping, line clamp, shrink-to-fit, nested scroll, height animation
  or JavaScript measurement. Text reflows at any size; the tracks simply grow for every state together.
- **Drawings:** `PracticeIllustration`, CSS shapes only, recreated (not copied) from the prototype's eight scene
  types with tokens: `switch` (crescent and switch), `trace` (branching trace), `layers` (stacked surfaces),
  `window`, `chart`, and `focus` / `orbit` / `frame` around an existing Lucide icon (already a dependency; four
  names added to `RESUME_ICONS`: `bell-ring`, `git-merge`, `git-pull-request`, `terminal`). `aria-hidden`.
  Highlights uses the switch, the trace and the stacked surfaces, as required.

## 5. Complete source inventory and mapping

`content/data/engineering-practices.yaml` keeps all **26 records unchanged** (titles, descriptions, tags,
icons, categories, order). Only `defaultCategory` was replaced by `defaultTopic`, and a `topics` mapping was
added. A category topic shows, per row: the first record's title, every record's description, and as supporting
terms the other records' titles followed by every tag, so **nothing a record says is lost** when records share a
row (tested against the real content). Mapping of all 26:

| # | Practice id | Title | Category | Topic › row | Combined with | Also in Highlights | Description |
|---|---|---|---|---|---|---|---|
| 1 | `component-architecture` | Component architecture | Architecture | Architecture › 1 |  |  | yes |
| 2 | `code-refactoring` | Code refactoring | Architecture | Architecture › 3 | `object-oriented-programming` (row title) |  | yes |
| 3 | `api-design` | API design | Architecture | Architecture › 2 |  |  | — |
| 4 | `object-oriented-programming` | Object-oriented programming | Architecture | Architecture › 3 | `code-refactoring` (supporting term) |  | — |
| 5 | `reusable-components` | Reusable component development | Frontend UI | Frontend › 1 |  | “Component reuse” | yes |
| 6 | `web-accessibility` | Web accessibility | Frontend UI | Frontend › 2 |  |  | yes |
| 7 | `frontend-performance` | Frontend performance optimization | Frontend UI | Frontend › 3 |  |  | yes |
| 8 | `unit-testing` | Unit testing | Quality & testing | Testing › 1 | `test-driven-development` (row title) |  | yes |
| 9 | `debugging` | Debugging & troubleshooting | Quality & testing | Testing › 3 | `performance-benchmarking` (row title) |  | yes |
| 10 | `end-to-end-testing` | End-to-end testing | Quality & testing | Testing › 2 |  |  | — |
| 11 | `test-driven-development` | Test-driven development | Quality & testing | Testing › 1 | `unit-testing` (supporting term) |  | — |
| 12 | `performance-benchmarking` | Performance benchmarking | Quality & testing | Testing › 3 | `debugging` (supporting term) |  | — |
| 13 | `release-management` | Release management | DevOps | DevOps › 1 |  | “Feature ownership” | yes |
| 14 | `environment-configuration` | Environment configuration | DevOps | DevOps › 2 |  |  | yes |
| 15 | `incident-management` | Incident management | DevOps | DevOps › 3 |  |  | — |
| 16 | `llm-api-integration` | LLM API integration | AI & automation | AI › 1 | `ai-assisted-development` (row title) |  | — |
| 17 | `ai-agent-workflows` | AI agent workflows | AI & automation | AI › 2 |  |  | — |
| 18 | `retrieval-augmented-generation` | Retrieval-augmented generation (RAG) | AI & automation | AI › 3 | `local-llm-deployment` (row title) |  | — |
| 19 | `ai-assisted-development` | AI-assisted development | AI & automation | AI › 1 | `llm-api-integration` (supporting term) |  | — |
| 20 | `local-llm-deployment` | Local LLM deployment | AI & automation | AI › 3 | `retrieval-augmented-generation` (supporting term) |  | — |
| 21 | `event-tracking` | Event tracking | Product analytics | Analytics › 1 |  |  | yes |
| 22 | `error-monitoring` | Error monitoring | Product analytics | Analytics › 2 |  | “Production debugging” | yes |
| 23 | `ab-testing` | A/B testing | Product analytics | Analytics › 3 |  |  | — |
| 24 | `cross-functional-collaboration` | Cross-functional collaboration | Collaboration | Team › 1 |  |  | yes |
| 25 | `agile-scrum` | Agile / Scrum | Collaboration | Team › 2 |  |  | yes |
| 26 | `technical-documentation` | Technical documentation | Collaboration | Team › 3 |  |  | — |

**Groupings to confirm (ambiguous):**

- **Architecture › 3:** *Object-oriented programming* (+ *SOLID principles*) appears as terms under *Code
  refactoring*, whose description is about software maintenance. The row can read as if OOP were part of that
  maintenance work.
- **Testing › 1:** *Test-driven development* and *Property-based testing* appear under *Unit testing*, whose
  description is the Jest-coverage achievement. It can read as if TDD was used in that work; nothing says so.
- **Testing › 3:** *Performance benchmarking* under *Debugging & troubleshooting*.
- **AI › 1 and AI › 3:** *AI-assisted development* with *LLM API integration*; *Local LLM deployment* with
  *Retrieval-augmented generation (RAG)*. None of the five AI records has a description, so these rows show
  titles and terms only.
- **Error monitoring** stays in Product analytics (its REVAMP_07 category) while Highlights presents it as
  "Production debugging"; it could equally belong to Quality & testing.
- **DevOps › 3** (*Incident management*) and **Team › 3** (*Technical documentation*) have no description or
  tags: their rows show a title only.

## 6. Highlights

A curated topic: no `category`, no new records, three rows that reference existing records and reuse their
wording.

| Row title (presentation label) | Record | Text shown |
| --- | --- | --- |
| Feature ownership | `release-management` | "Led the implementation and release of Dark Mode." — a passage of the record's description (the schema checks it) |
| Production debugging | `error-monitoring` | The record's full description ("Led an error-handling refresh as technical owner, using Datadog to trace failed rewards transfers to missing user IDs.") |
| Component reuse | `reusable-components` | The record's full description |

The three row titles are new presentation labels from the brief's own wording; they need the owner's approval
(decision 2). The prototype's sentences ("…at FanDuel", "Used Datadog to trace…", "Built shared UI components so
teams could avoid duplicating work") were not used, because they are not the records' wording.

Validation (`engineeringPracticesSchema`): unknown or duplicate ids (categories, practices, topics); unknown
default topic; a reference to a practice that does not exist or belongs to another category; a practice missing
from, or in more than one, category topic (full coverage); a practice repeated within a topic; not exactly three
groups; a name that does not contain its label; `title`/`summary` in a category topic; a curated row without a
title, without anything to show, or with a summary that is not a passage of a referenced description; a framing
drawing without an icon or a complete drawing with one; a term shown twice in a row. Presentation labels live in
YAML; the release checks are unchanged.

## 7. Component architecture

| Unit | Kind | Responsibility |
| --- | --- | --- |
| `src/app/resume/page.tsx` | Server route (container) | Loads content, maps topics to rows, composes |
| `ui/TopicSwitcher` | **Client** (the only new client boundary) | Selected topic id; labelled button group; region of stacked topics |
| `portfolio/PracticeGroup` | Server, presentational | One row: title, summary, terms, drawing |
| `portfolio/PracticeIllustration` | Server, presentational | The CSS line drawings |
| `portfolio/PracticeCatalog` | Server, presentational | The printed list of all records (composes `PracticeNotes`) |
| `lib/content/practiceTopics.ts` | Pure functions | `listGroupTerms`, `resolvePracticeTopics` |
| `lib/gridKeyboard.ts` | Pure function | Left/Right, Up/Down by row, Home, End in a button grid |
| `ui/CategoryBrowser` | Modified (client) | Roles follow the displayed control; focus follows a layout change |
| `portfolio/TableOfContents` | Modified | `variant="row"` (default output unchanged), `className` |
| `ui/Card` | Modified | Optional `id` |

`CategoryBrowser` is now used for Technical skills only. Rows are rendered on the server and passed to the client
component as elements; no YAML, loader or professional record reaches the browser beyond the rendered text.

## 8. YAML and validation changes

- `engineering-practices.yaml`: `defaultCategory` → `defaultTopic`; new `topics` (documented in the file and in
  `docs/OWNER_CONTENT_GUIDE.md` §5). Records unchanged.
- `resume.yaml`: new `jumpLinks` (title and four labels); comments updated. Existing copy unchanged.
- `preview.yaml` (development only): a synthetic practice row for the component preview.
- Schemas: `PRACTICE_ILLUSTRATIONS`, `PRACTICE_TOPIC_GROUPS`, topic and group schemas and cross-checks; four
  icon names; `jumpLinks`; preview copy.

## 9. Technical skills

- Unchanged: categories, technologies, logos, neutral icons, credits, required links, Core stack default, the
  35/65 split, the select fallback, the 1024–1279 side-by-side layout.
- **Labels at 1280 and 1366:** tried 14 px with natural wrapping first, as asked: it fits. The longest word
  ("Languages", ~70 px) fits the narrowest list; "Backend & APIs" and "Testing & data" wrap to two lines inside
  the 44 px tab. The 12 px step (REVAMP_07) is removed. Measured: 14 px, no clipped label at 1280 and 1366
  (e2e) and at every matrix size in three engines. The 7:3 ratio is unchanged (0.700).
- **Semantics follow the displayed control.** With the tab list: `tablist`/`tab`/`tabpanel`, as before. With the
  select (phones, or enlarged text): no tab roles are exposed (the list is `display: none`), and the panel is an
  ordinary `region` named after the selected category, with no tab stop; nothing refers to hidden tabs. The
  component reads which control CSS displays (a `ResizeObserver` on its own box, which is what changes when a
  media or container query can switch it) and, if the focused control has just been hidden, moves focus to the
  other one. Selection survives every change; no live region; panel content is not duplicated; ids are unique.
  The server HTML starts with tab roles and is corrected on mount (a brief pre-hydration state on phones).

## 10. Helping recruiters find the work

- **Introduction:** from 1024 px the actions sit to the right of the introduction, level with its last line;
  the space after the header is reduced. Status, dates and copy unchanged.
- **No PDF configured:** `/resume` now shows no unavailable note and no empty container; "Get in touch" remains.
  A configured PDF still renders the native `download` link (scenario test). `/contact` still shows the note.
- **Experience start** (top of the Experience heading in the first view, CSS px; before → after):

| Window | Before | After | Change |
| --- | --- | --- | --- |
| 1440×900 | 455 | 379 | −76 |
| 1024–1920 (all desktop sizes) | 455 | 379 | −76 |
| 390×844 | 625 | 617 | −8 |
| 768×1024 | 505 | 557 | +52 |
| 320×568 | 753 | 807 | +54 |

  Below 1024 px the new "Jump to" row (one or two lines) sits above Experience, so at 320 and 768 px Experience
  starts lower even though the gap above it is smaller; the row takes the reader straight to each section.
- **Jump links** below 1024 px: "Jump to: Experience · Skills · Practices · Projects" (`TableOfContents` row
  variant, labels from YAML, stable section ids `experience`, `skills`, `practices`, `projects`), not sticky,
  wrapping, ≥ 44 px tall, visible focus, hidden from 1024 px and in print. Targets have `scroll-margin-top` and
  land 16 px below the window top (the header is not fixed below 1024 px; the fixed bottom bar never covers a
  target); direct loads of `/resume#skills` and `/resume#practices` work (e2e).
- Dates stay beside position titles.

## 11. Emphasising accomplishments: proposal only

The achievements are plain strings in `experience.yaml`, a shared record the brief says not to change, and the
model has no safe way to mark a phrase. Proposed approach (not implemented):

```yaml
# content/data/resume-emphasis.yaml (résumé only)
emphasis:
  - position: fanduel-software-engineer-ii
    achievement: 4          # 1-based index into that position's achievements
    phrase: reduced related errors to fewer than 15 per day
```

Validation: the position and achievement exist; the phrase occurs **exactly once, verbatim** in that achievement;
at most one phrase per achievement and at most ~8 words; no markup in YAML. Rendering splits the string into
before / `<strong>` phrase / after in `ExperienceDetails`; no HTML, no automatic number matching, and the
Overview untouched. The owner chooses each phrase.

## 12. Proposals and flags for owner review (nothing applied)

**Shorter titles (presentation only, if approved):** Reusable component development → *Reusable components*;
Frontend performance optimization → *Rendering performance*; Debugging & troubleshooting → *Debugging*;
Cross-functional collaboration → *Cross-team delivery*; Retrieval-augmented generation (RAG) → *Retrieval (RAG)*;
Environment configuration → *Environment setup*.

**Evidence-based descriptions (each restates `experience.yaml`; for approval):**

- API design → evidence supports *API integration* instead: "Integrated REST and GraphQL APIs into core product
  features." (SE achievement 2). "API design" itself has no evidence.
- Collaboration → a *Mentoring* note is supported: "Mentored and trained 2 engineers." (SE II description).
  *Technical documentation* has no evidence.
- Incident management → only "production reliability" in the SE II description; too weak, leave without one.

**Flags (not resolved by guessing):**

- **Duplicate FanDuel dates:** Software Engineer II and Software Engineer both run Mar 2023 – Jun 2026.
- **Daily users:** SE II summary "1.5M+ daily users" (Overview) vs achievement "4.5M+ daily users".
- **Unsupported descriptions:** *Component architecture* (evidence says application architecture), *Code
  refactoring* (evidence says maintenance), *Agile / Scrum* (internship-level evidence); every title-only
  practice and all 33 tags remain unconfirmed (REVAMP_07 §11).
- **AI claims:** all five AI practices, the 12 AI & LLM technologies and "growing focus on applied AI" have no
  support in `experience.yaml`; the AI Resume Workspace project is still placeholder content.
- **Google AdSense** sits in Technical skills › Testing & data; an advertising product. Confirm it belongs.
- **"Testing & data" is broad:** testing tools, observability (Datadog, PagerDuty), product analytics
  (Amplitude, Optimizely), a standard (WCAG), a database (PostgreSQL) and AdSense. A split such as *Testing* and
  *Data & observability* is possible; not done.

## 13. Accessibility

Labelled group of native toggle buttons with `aria-pressed`, `aria-controls` to a section region named after the
selected topic; Tab reaches every button, Enter/Space select, Left/Right move (wrapping), Up/Down move a row,
Home/End; focus is visible (global outline); selection is never colour alone. Inactive topics: `visibility:
hidden` + `inert` + `aria-hidden` — verified absent from the accessibility tree (Playwright aria snapshot), not
focusable. Drawings `aria-hidden`. Reduced motion removes the buttons' transitions (verified); there is no other
motion. 200 % text: in the 1440 px sidebar the buttons take two columns in every state, the drawings drop out and the text
reflows; no clipping, overflow or drift (e2e at 1280, screenshot at 1440). 200 % browser zoom screenshots in the
package. axe passes on `/resume` in Chromium, Firefox and WebKit. Manual screen-reader testing was not performed.

## 14. Print verification

`pnpm qa:resume-print` (new, `scripts/capture-resume-print.ts`, documented in `CONTRIBUTING.md`) prints the
production export to two real Chromium Letter PDFs with print media, after fonts load and with no running
animation, from fresh pages: one as the page opens, one after choosing another skills category and another
practices topic. Results (both PDFs in the package, every page rendered to PNG with the Windows PDF engine and
inspected visually):

- **6 pages**, white paper, readable dark text; no controls, navigation, skip link, actions, jump links,
  credits, logos, icons or drawings; no faded content, overlap, clipping or blank page.
- **Text identical** between the two selections (`pdftotext` comparison).
- Compared with the data (letters-and-digits comparison, so wrapping and hyphenation do not matter):
  **67 / 67** technologies exactly once in Technical skills; every category label; **26 / 26** practices with
  every title, every description exactly once and every tag; Core stack and Highlights absent.
- The print-media DOM test (e2e) additionally checks no running animation, no faded element, a white root and
  a hidden skip link, in three engines.

Print acceptance: **passed**, on Chromium's PDF output. Other browsers' print engines were not used to make
PDFs. The QA PDFs were not published as the owner's résumé.

## 15. Responsive measurements

The REVAMP_07 matrix (33 sizes, including breakpoint edges 599/600, 1023/1024, 1279/1280 and landscape phones),
re-run on the production export in **Chromium, Firefox and WebKit**, every Technical skills category and every
practices topic plus a return to Highlights at each size (`measurements/viewport-matrix-*.json`):

- **0 problems** in each engine: no horizontal overflow, no clipped or out-of-card label, button, text or
  technology, tabs and buttons ≥ 44 px, one shown topic, correct Technical skills role per control, no failed
  request or console error (apart from the documented Windows prefetch 404s, QA-01).
- **Topic geometry drift 0.0 px** at all 33 sizes in all three engines (card size, every button's position and
  width, every row's top and height, every title's top, measured from the card).
- Four topic columns at every size (two only with enlarged text); drawings shown everywhere except the narrowest
  containers; Technical skills labels 14 px everywhere; 7 : 3 ratio 0.700 at every desktop size.
- The e2e stability test (`practice-topics.spec.ts`) measured ≤ 1 px with mouse, keyboard and touch at 390, 768,
  1024, 1280 and 1440, with geometry attached to the test results; per-width topic geometry for 320–1920 is in
  `measurements/measurements-after.json`.

## 16. Regression results

| Command | Exit | Final result (baseline) |
| --- | --- | --- |
| `pnpm content:validate` | 0 | 20 files valid, 59 placeholders (same) |
| `pnpm check` | **0** | Complete after the formatting correction (section 21): format, lint, stylelint, typecheck pass; Vitest **612 / 612** (566); build; Playwright **290 passed, 4 skipped** (273 / 4) |
| `pnpm test:e2e:browsers` | 0 | **535 passed, 14 skipped** (502 / 13); the extra skip is touch in Firefox |
| `pnpm audit` | 0 | No known vulnerabilities |
| `pnpm content:release-check` | 1 | 59 placeholders, 3 drafts: output unchanged (expected) |

First browser run: 8 failures. One was a test defect (Firefox reports a `scrollWidth` for inline boxes whose
`clientWidth` is always 0; the 200 % clip check now skips inline elements, nothing was clipped). The rest came
from me running separate Playwright commands during the suite, which cleared `test-results/` under it (`ENOENT`
on trace files); every one passed alone, and the complete suite then passed cleanly, as reported above.

Superseded tests replaced (the approved behaviour required it): the practices tab list checks (now topic
buttons), the REVAMP_07 divider-alignment check of two tab lists at 1024–1279 (practices has no tab list; the
headings are now checked level), "unavailable note on the résumé" (now absent; contact checked), the print
practices assertions (now: every record exactly once, no topics or Highlights), the practices content
scenarios (now topics; the "empty practices card" scenario is impossible under the new schema), the practices
schema tests (new model; every old record-level assertion kept). The category content e2e now waits for every
link's Next.js prefetch before recording requests: on phones, reaching the practices now scrolls past the project
links, whose prefetch (`/projects/…`, present in the baseline too) is not caused by a selection. No assertion was
weakened. New: `practice-topics.spec.ts` (stability at 5 sizes, keyboard, touch, accessibility tree, longest
copy, 200 % text, reduced motion, jump links, hash loads, Technical skills semantics and labels),
`TopicSwitcher`, `PracticeGroup`, `PracticeIllustration`, `PracticeCatalog`, `gridKeyboard`, `TableOfContents`
row, schema and scenario tests.

Overview and contact: **byte-identical** before/after screenshots at 12 sizes (320 to 2560). Contact was compared
as is; the Overview with reduced motion, because its animated particle background makes even two captures of the
unchanged baseline differ.

## 17. Files changed

- Content: `content/data/engineering-practices.yaml`, `content/copy/resume.yaml`, `content/copy/preview.yaml`.
  (`content/` and `public/` otherwise byte-identical to the start; checked by checksum.)
- Source: `src/app/resume/page.{tsx,module.scss}`, `src/app/layout.module.scss`, `src/app/preview/page.dev.tsx`,
  `src/styles/{_vars,_print}.scss`, `src/lib/content/{loadContent.ts,schemas/professional.ts,schemas/site.ts}`,
  `src/components/ui/{CategoryBrowser/*,Card/Card.tsx}`, `src/components/layout/SkipLink/SkipLink.module.scss`,
  `src/components/portfolio/{ExperienceDetails/ExperienceDetails.module.scss,PracticeNotes/PracticeNotes.module.scss,ResumeIcon/ResumeIcon.tsx,TableOfContents/*}`;
  new `src/components/ui/TopicSwitcher/*`, `src/components/portfolio/{PracticeGroup,PracticeIllustration,PracticeCatalog}/*`,
  `src/lib/{gridKeyboard,gridKeyboard.test}.ts`, `src/lib/content/practiceTopics.ts`.
- Tooling: `.prettierignore` (two reference files, section 21); new `scripts/capture-resume-print.ts`; `package.json` (script `qa:resume-print` only);
  `playwright.config.ts` (the new spec is desktop-only, like the other viewport-setting specs).
- Tests: `src/app/contentScenarios.test.tsx`, `tests/fixtures/completedContent.ts`,
  `tests/integration/resume.test.ts`, `tests/e2e/resume-contact.spec.ts`, new `tests/e2e/practice-topics.spec.ts`.
- Docs: `CONTRIBUTING.md`, `docs/{OWNER_CONTENT_GUIDE,COMPONENT_INVENTORY,DESIGN_SYSTEM,ARCHITECTURE,ACCEPTANCE_CRITERIA,CONTENT_COMPLETION_CHECKLIST}.md`,
  `docs/design-v2/REVAMP_BUILD_ORDER.md`, `.cursor/rules/architecture-components.mdc`, this report.

## 18. Screenshots and review package

`docs/reviews/REVAMP_07_1_REVIEW.zip`: this report; `REVAMP_07_1_SOURCE_REVIEW.md` (every changed or new file
with checksums); `screenshots/` (before, layout at 8 widths first view and full page, every topic at 8 widths,
Technical skills Core stack and longest category at 8 widths, reference states and side-by-side comparison
sheets, focus, 200 % text and zoom, print media, Overview and contact before/after, contact sheets);
`print/` (the two QA PDFs, the baseline print-media PDF, the REVAMP_07 workflow reproduction, every page of each
as PNG, the data comparison results); `measurements/` (topic geometry at 8 widths, Experience start before and
after, viewport matrices for three engines); `test-results/` (baseline and final logs).

## 19. Remaining decisions, limitations and checks not run

Decisions for the owner:

1. Team's accessible name "Team collaboration" (the brief maps Team to "Collaboration", which would fail WCAG
   2.5.3 with the visible label "Team").
2. The Highlights titles "Feature ownership", "Production debugging", "Component reuse" and the Dark Mode
   passage.
3. The ambiguous groupings (section 5), shorter titles and descriptions (section 12), the emphasis proposal
   (section 11) and every flag in section 12. All factual changes remain pending your approval.
4. Resolved: the reference-file formatting failure was corrected (section 21); the two files are excluded by
   name in `.prettierignore` and remain byte-identical.

Limitations: rows are as tall as the longest copy in each position (stable by design; e.g. ~180 px at the 1440
sidebar); Technical skills' select-mode roles are applied after hydration; WebKit is Playwright's build, not
Safari; Firefox cannot emulate touch in Playwright (touch tested in Chromium and WebKit); manual screen-reader
testing not done; print verified on Chromium PDFs only; the Windows-only Next.js prefetch 404s (QA-01) remain;
the 59 placeholders and 3 drafts still block release. Checks not run: none of the required commands were
skipped; `pnpm check` now runs to completion and exits 0 (section 21).

## 20. Verdict

**Engineering readiness:** ready for review. **Content readiness:** not ready for release (owner decisions above
and the existing release blockers). **Visual fidelity:** matches the approved reference's structure, controls,
active state and drawings (comparison sheets); differences are deliberate: real copy (taller rows), Geist and
existing tokens, no invented summaries. **Print:** corrected and verified on real PDFs.

REVAMP_07.1 is complete and stopped for review. No further phase started.

**Review outcome (2026-12-17):** the visual design was accepted after independent review. The review found
one keyboard defect: the arrow keys moved from the selected topic button instead of the focused one. It was
corrected in REVAMP_07.2 with no visual change (`docs/reviews/REVAMP_07_2_REPORT.md`).

## 21. Formatting correction

The only remaining check failure was `format:check`. `prettier --check .` named exactly two files, both
untracked approved design references:

- `docs/references/v2/revamp-07-1-all-topics/All-topics.html`
- `docs/references/v2/revamp-07-1-all-topics/REVAMP_07_1.md`

Both are now excluded by name in `.prettierignore`, with a comment, below the existing `docs/reviews/` entry.
The folder itself is not excluded, and no application source, test, content, configuration or other document is
excluded. `Lucide-LICENSE.txt` was not reported (Prettier does not check `.txt` files), so it is not listed.

The reference files remain byte-identical (SHA-256, identical before and after the change):

| File | SHA-256 |
| --- | --- |
| `All-topics.html` | `8dd7acd4edb838b274eb5420a07bcb089ca3437849724aeed8d937ad4515bcf7` |
| `Lucide-LICENSE.txt` | `b495047bd93a9b06913511076f504daba17d5bbeb3e0650f3bb53a4220329c57` |
| `REVAMP_07_1.md` | `441be6f8576f69206bcc0d249b52508829168b0997e02d205a03ec47b7ccd7b1` |

Results after the correction (logs in the package: `test-results/formatting-correction-*.log`):

| Command | Exit | Result |
| --- | --- | --- |
| `pnpm check` | **0** | All files formatted; lint, stylelint, typecheck pass; Vitest 612 / 612; build; Playwright 290 passed, 4 skipped |
| `pnpm audit` | 0 | No known vulnerabilities |
| `pnpm content:release-check` | 1 | 59 placeholders, 3 draft articles; output identical to the earlier final run (expected release blockers) |

No visual, source, content or test change was made. Nothing committed, pushed or deployed.

# REVAMP_07 — Résumé redesign and interactive skills

**Date:** 2026-12-16. **Branch:** `resume_techskills`, base `2f7c7fa` ("update tech skills"). Nothing committed,
pushed, merged or deployed. ScriptBoard not touched. No dependency changes. Screenshots:
`docs/screenshots/revamp-07/` (git-ignored). Package: `docs/reviews/REVAMP_07_REVIEW.zip`.

## 1. Repository status and baseline

- Start: clean tree except the untracked reference folder `docs/references/v2/resume-redesign/` (left as is).
  The repository matched the REVAMP_06 report (its work is committed as `0050036`/`2f7c7fa`).
- Checksums of all 86 files in `content/` and `public/` were recorded before any edit.
- Baseline, **run to completion before any file was edited** (unlike REVAMP_06):

| Command                      | Exit | Baseline result                                          |
| ---------------------------- | ---- | -------------------------------------------------------- |
| `pnpm content:validate`      | 0    | 19 files valid, 59 placeholders                          |
| `pnpm check`                 | 0    | Vitest 525 / 525; Playwright 258 passed, 4 skipped       |
| `pnpm test:e2e:browsers`     | 0    | 472 passed, 13 skipped                                   |
| `pnpm audit`                 | 0    | No known vulnerabilities                                 |
| `pnpm content:release-check` | 1    | 59 placeholders, 3 draft articles (expected)             |

All match the previous report exactly. "Before" screenshots were taken from that baseline export.

## 2. Reference inspection

Inspected `Resume-Desktop.png`, the README and icon notices, and Full-page / First-view / Technical-skills /
Engineering-practices studies at 390×844, 768×1024, 1024×768, 1280×800 and 320×568. Taken from them: one
document surface for the left column with hairline separators; a heading + hairline + 35/65 category browser
in each sidebar card; category icons dropped in the 1280 sidebar; credits directly under Engineering
practices; select controls on phones; two-column technology grid on phones. **Not taken:** the mockups'
illustrative bullets, the "Software Engineer II / Internship" wording, the example practice notes
("Built shared UI…", "Helped teams at FanDuel…"), SSR/SSG/CSR-style tags as claims, Inter, and the images
themselves. The header "Get in touch" placement in the mockup was not adopted; the existing actions row
(download + contact) is kept, as the brief requires.

## 3. Desktop layout (≥ 1280 px)

`grid-template-columns: minmax(0, 7fr) minmax(0, 3fr)` with a 24 px (`$spacingLg`) gap: fr units share the
width left after the gap, so no overflow. Measured ratio of the document card to the sidebar: **0.700** at
all ten desktop sizes. Left: one `Card` holding Experience, Education, Certifications and Selected projects
as sections divided by `$subBorder` hairlines; positions keep their timeline rule, and qualifications and
projects now share it. Right: Technical skills, Engineering practices, logo credits. `align-items: start`:
nothing is stretched. Main remains the desktop scroll container.

## 4. Tablet layout

- **1024–1279 (landscape):** document full width; the two cards side by side in equal columns below it; the
  credits stay under Engineering practices (a wrapper keeps them together). Tests check equal widths, level
  tops and aligned internal dividers (same offset and top for both category lists).
- **600–1023 (portrait):** everything stacked: document, Technical skills, Engineering practices, credits.
  Both cards keep the 35/65 split. Existing navigation behaviour unchanged.

## 5. Mobile layout (< 600 px)

The category list is replaced by a full-width native `<select>` (visually hidden `<label>`, selected
category's icon and a chevron drawn over it, 44 px+). Technologies: two columns where they fit (columns of
at least 9 rem), one at 320–375. Practice notes full width; tags wrap. Page scrolling and bottom navigation
unchanged; no horizontal scrolling at any measured width. Font sizes are not reduced on phones.

## 6. Internal column ratios

`minmax(0, 35fr) minmax(0, 65fr)` in `CategoryBrowser` itself, so both cards always share it. The narrowest
category word ("Collaboration") needs ~88 px at 14 px. To keep labels whole, in the order the brief sets:
the sidebar cards use 16 px side padding (a new optional `--card-padding-inline` on `Card`, matching the
mockup); icons hide when the browser is narrower than 25.625 rem (≈1280–1600 desktop sidebars); labels step
down to `$fontSizeXs` below 20 rem (only the 1280 sidebar); below 18 rem the select replaces the list (only
reached with enlarged text). Thresholds are in rem so a larger text size triggers them earlier. Words are
never broken. **Compromise:** at exactly 1280–1366 px the category labels are 12 px, and icons are absent
from 1280 to 1600 px.

## 7. Technical Skills implementation

`TechnologyList` (flat rows of the shared `TechnologyName`; rows ≥ 36 px; auto-fill grid) inside
`CategoryBrowser`. No pills, ratings, bars, years or hover effects. Only the existing required logo links
(React, GraphQL, Node.js, Jest, Webpack, Express, Kubernetes) are interactive inside panels. Default
category: **Core stack** (from `defaultCategory`). Categories: Core stack, Languages, Frontend, Backend &
APIs, Cloud & tools, Testing & data, AI & LLMs.

## 8. Engineering Practices implementation

`PracticeNotes` inside a second, independent `CategoryBrowser`: per note a 16 px `$info` line icon, an `h3`
title, an optional description, optional `Tag variant="compact"` labels, hairlines between notes. Default
category: **Frontend UI**. Categories: Architecture, Frontend UI, Quality & testing, DevOps, AI & automation,
Product analytics, Collaboration. 26 practice notes; 13 have a description (all from `experience.yaml`).

## 9. Complete skills migration

Totals: technical skills 64 → **67** (all 64 kept; Atlassian Jira, Atlassian Confluence and Google AdSense
moved in from the former additional skills). Former additional skills: 62 → 3 technologies + **26 practice
titles + 33 tags**. No item removed, none added, none reworded except sentence case (e.g. "Design Systems"
→ "Design systems"). Moved between technical groups: GraphQL (Frontend → Backend & APIs), PostgreSQL
(Backend → Testing & data), LLM APIs (Backend → AI & LLMs); moved items are appended to keep each group's
order. Core stack references the Overview selection (TypeScript, React, Next.js, Node.js, Python, GraphQL);
`overview` itself is unchanged, so the Overview is unchanged. New neutral icons (generic Lucide, generated
with the existing script): `square-kanban` (Jira), `book-open-text` (Confluence), `megaphone` (AdSense).

The complete row-by-row mapping is in the appendix at the end of this report.

## 10. Unsupported or questionable classifications

- **Google AdSense** (advertising product) placed under Testing & data with analytics tools; confirm it
  belongs on the résumé at all.
- **WCAG** remains a technology (Testing & data) although it is a standard; overlaps the practice "Web accessibility".
- **Tauri** (desktop framework) stays in Cloud & tools, where REVAMP_06 put it.
- **PostgreSQL** moved to Testing & data so that category's "data" has a database; it could equally stay in Backend.
- Near-overlaps kept (not merged): LLM APIs / LLM API integration; Git / Version control; Docker /
  Containerization; GitHub Actions, Buildkite, Jenkins / CI/CD; Amplitude / Product analytics; Datadog /
  Error monitoring; Optimizely / A/B testing, Feature flags; Postman / API design.
- Tags are thematically related existing items, **not** evidence that the description demonstrates them
  (e.g. "State management" under Reusable component development).

## 11. Professional claims requiring owner confirmation

Descriptions written (each restates `experience.yaml` without enlarging it; confirm wording):

| Practice | Description source in `experience.yaml` | Concern |
| --- | --- | --- |
| Component architecture | SE description: "application architecture, database connectivity and infrastructure configuration" | Evidence says *application* architecture; title is your listed item |
| Code refactoring | SE description: "Addressed software maintenance needs…" | Maintenance ≠ refactoring; confirm or remove the description |
| Reusable component development | SE achievement 2 | — |
| Web accessibility | SE II achievement 2 ("~9 months…Section 508") | — |
| Frontend performance optimization | SE achievement 3 | — |
| Unit testing | SE achievement 3 ("85%+…Jest") | Ledger: reported metric |
| Debugging & troubleshooting | SE II description | — |
| Release management | SE II description + achievement 1 (Dark Mode release) | REVAMP_06 flagged as ownership-implying |
| Environment configuration | SE description + achievement 1 (IaC) | — |
| Event tracking | SE II achievement 3 | — |
| Error monitoring | SE II achievement 4 ("technical owner") | — |
| Cross-functional collaboration | SE II description + achievement 2 | — |
| Agile / Scrum | Intern description + achievement 3 | Intern-level experience |

**No description (owner input needed):** API design, Object-oriented programming, End-to-end testing,
Test-driven development, Performance benchmarking, Incident management, **all of AI & automation** (LLM API
integration, AI agent workflows, RAG, AI-assisted development, Local LLM deployment), A/B testing,
Technical documentation. Nothing in `experience.yaml`, approved projects or the claims ledger supports
them; the projects and articles that might (AI Resume Workspace, testing articles) are placeholders or drafts.

**Tags still unconfirmed (all 33):** in particular System design, SOLID principles, Property-based testing,
Model Context Protocol (MCP), Multi-agent systems, Human-in-the-loop workflows, Embeddings, Sprint planning.
Plus every REVAMP_06 item in its section 19 that still appears (technologies not visible in experience text,
AI tools, Redis absent from skills).

No placeholders were added: unconfirmed descriptions are omitted, not marked, so the release blockers are unchanged.

## 12. Component architecture

| Unit | Kind | Responsibility |
| --- | --- | --- |
| `src/app/resume/page.tsx` | Server (route = container) | Loads content, maps categories to panels, composes |
| `ui/CategoryBrowser` | **Client** (only client boundary added) | Selected id; vertical tablist + select; panels shown/hidden |
| `portfolio/TechnologyList` | Server, presentational | Flat technology rows via `TechnologyName` |
| `portfolio/PracticeNotes` | Server, presentational | Practice notes |
| `portfolio/ResumeIcon` | Server, presentational | Content icon name → Lucide drawing |
| `src/lib/tabKeyboard.ts` | Pure function | Arrow/Home/End targets, shared by `Tabs` and `CategoryBrowser` |
| `ui/Tag` | Modified | `variant`: `default` (unchanged output), `compact` |
| `ui/Card` | Modified | Optional `--card-padding-inline` (default unchanged) |
| `portfolio/SkillGroups` | **Removed** | No remaining users |

`Tabs` was inspected and not reused directly: it is horizontal and keeps every panel stacked at the
tallest height, which would leave large blank space for short categories; changing it would risk the
Overview's previews. Its keyboard logic was extracted instead (behaviour unchanged; its tests pass as before).
Panels and icons are server-rendered elements passed into the client component; no YAML, evidence notes or
loaders reach the browser.

## 13. YAML and validation changes

- `skills.yaml`: `defaultCategory`, `coreStack` (`id`, `label`, `icon`, references), `icon` per group, new
  labels, three moved items, three icons; `additionalGroups` removed (moved, not deleted).
- New `engineering-practices.yaml` (registered in `CONTENT_FILES`, strict schema, `getEngineeringPractices()`).
- `resume.yaml`: `practicesTitle`, `skillsCategoriesLabel`, `practicesCategoriesLabel`, `practiceTagsLabel`;
  `additionalSkillsTitle` removed.
- Validation: closed icon enum (`RESUME_ICONS`); duplicate category/practice ids; duplicate technology
  definitions (case/spacing-insensitive); Core stack and overview references must exist; unknown default
  category; empty labels/titles/descriptions; empty tag lists; a tag repeating its title or another tag
  (case-insensitive); unknown keys (strict). Logo links keep the existing https-only rule. Default category
  that is empty → first populated category (loader, tested).

## 14. Accessibility

Vertical `tablist` (`aria-orientation`), `aria-selected`, `aria-controls` / `aria-labelledby`, roving
tabindex, ArrowUp/ArrowDown (wrapping), Home, End; selection by click/Enter/Space natively (buttons). Hidden
panels use `hidden`, so nothing inside them is focusable or announced. Unique ids via `useId` (tested).
Selected state: cyan bar + tint + weight + colour (not colour only). Exactly one control is displayed per
width, so assistive technology only meets that one; switching layout keeps the selection (tested at
1440 → 390). Icons `aria-hidden`. Reduced motion disables the 150 ms opacity fade. axe passes on `/resume`
in Chromium, Firefox and WebKit. 200 % browser zoom (720×450 CSS at DSF 2) and 150 % / 200 % root text
size at 1024–1920: no overflow, no clipped label. Skip link unchanged.

**Compromise:** below 600 px the panels keep `role="tabpanel"` while the tablist is not displayed; each is
still named by its (hidden) tab through `aria-labelledby`.

## 15. Print behavior

All populated categories of both cards print, each under its label; Core stack is left off (its entries
are in their own categories, so every technology prints exactly once, tested); tab lists, selects, logos,
icons and credits are hidden; titles and descriptions print. Chromium Letter PDF:
**4 pages** (`print/resume-print-letter.pdf`). REVAMP_06 recorded 6 pages for its layout; the baseline PDF
was not re-generated in this phase, so that comparison is from its report.

## 16. Responsive measurements

Automated matrix (`viewport-matrix-*.json` in the package): 33 sizes (the 30 required plus 599, 1023, 1279
boundaries) × every category of both cards, in **Chromium, Firefox and WebKit**: no horizontal overflow,
no clipped or overlapping labels, technology rows or tags, exactly one control and one panel displayed,
all tabs and selects ≥ 44 px, no failed requests or console errors apart from the documented Windows
prefetch 404s (QA-01). Arrangement: stacked < 1024; cards side by side 1024–1279; 7:3 ≥ 1280. Select below
600 (including 568×320), list from 600 (667×375 and 844×390 landscape phones get the list).

## 17. Regression results

| Command                      | Exit | Result                                                  |
| ---------------------------- | ---- | ------------------------------------------------------- |
| `pnpm content:validate`      | 0    | 20 files valid (new file), 59 placeholders              |
| `pnpm check`                 | 0    | Vitest **566** / 566 (525); Playwright **273** passed, 4 skipped (258 / 4) |
| `pnpm test:e2e:browsers`     | 0    | **502** passed, 13 skipped (472 / 13)                    |

Overview: byte-identical screenshots before/after at 12 sizes (2560 to 320). Containment, application
window, ScriptBoard previews, filtering, Markdown, demos, media, writing, contact, 404, navigation, font
fallback, private evidence and logo validation specs all pass unchanged. The completed-content and
focused-launch scenarios run in `contentScenarios.test.tsx` (temporary folders only); checksums confirm
`content/` and `public/` differ from the start only by the intended files (section 20).

**Superseded tests updated (approved behaviour required it):** REVAMP_06 additional-skills scenarios and
e2e (section no longer exists) → replaced by category scenarios; skill-group heading checks → tab labels;
column placement (now incl. 1280 and the 7:3 ratio); print headings; skills schema tests (new model);
`media-and-logos` résumé checks now choose each category first and require each name to print exactly
once; two measurements moved to a single DOM evaluation to avoid Playwright's known Firefox crash (noted in
the spec since REVAMP_05). No assertion was weakened. Overflow widths added: 599, 600, 1023, 1279, 1280.

**Reverted during the work:** I first right-aligned job dates; the existing approved test "résumé dates
sit next to their role titles" failed, and since the brief does not require it, the change was reverted.

New tests: `CategoryBrowser` (11), `tabKeyboard` (11), `TechnologyList` (3), `PracticeNotes` (2), schema,
loader and scenario tests, and e2e for breakpoints 599/600/1023, cards side by side at 1024/1194/1279, every
category in both cards with list and select (no navigation, no data requests), independent state and layout
persistence, keyboard with focus and scroll retained, print.

## 18. Dependency audit

`pnpm audit`: exit 0, no known vulnerabilities. No dependency added or changed.

## 19. Release validation

`pnpm content:release-check`: exit 1, **59 placeholders and 3 drafts, output identical line for line to
the baseline**. No placeholder added or removed. The export used for every screenshot and test is built
from the owner's actual `content/`.

## 20. Files changed

- Content: `content/data/skills.yaml`, `content/copy/resume.yaml`, new `content/data/engineering-practices.yaml`.
- Assets: new `public/images/technologies/icons/{square-kanban,book-open-text,megaphone}.svg`.
- Source: `src/app/resume/page.{tsx,module.scss}`, `src/lib/content/{schemas/professional.ts,loadContent.ts,contentFiles.ts}`,
  `src/styles/_vars.scss`, `src/components/ui/{Card/Card.module.scss,Tag/Tag.{tsx,module.scss},Tabs/Tabs.tsx}`,
  `src/components/portfolio/QualificationList/QualificationList.module.scss`, `src/app/preview/page.dev.tsx`;
  new `src/components/ui/CategoryBrowser/*`, `src/components/portfolio/{TechnologyList,PracticeNotes,ResumeIcon}/*`,
  `src/lib/tabKeyboard{,.test}.ts`; removed `src/components/portfolio/SkillGroups/*`.
- Tests: `src/app/contentScenarios.test.tsx`, `tests/integration/{resume,releaseCheck}.test.ts`,
  `tests/fixtures/completedContent.ts`, `tests/e2e/{resume-contact,media-and-logos}.spec.ts`, `tests/e2e/helpers.ts`.
- Docs: `OWNER_CONTENT_GUIDE.md` (section 5 rewritten with YAML examples), `COMPONENT_INVENTORY.md`,
  `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `ACCEPTANCE_CRITERIA.md`, `CONTENT_COMPLETION_CHECKLIST.md`,
  `design-v2/REVAMP_BUILD_ORDER.md`, `design-v2/TECHNOLOGY_LOGOS.md`; rules `architecture-components.mdc`, `content.mdc`.

## 21. Screenshots and review artifacts

`docs/screenshots/revamp-07/` (production export, owner's content; no synthetic content is pictured):
`before/` (7 sizes, viewport and full), `layout/` (13 sizes incl. breakpoint edges, viewport and full),
`categories-desktop/` and `categories-mobile/` (every category of both cards), `closeups/` (1280, 1920,
1024, 768), `focus/` (tab, panel, practices tab, phone select), `zoom/` (200 % zoom, 200 % text), `print/`
(print render and PDF), `reference-comparisons/` (7 side-by-side sheets; left = illustrative mockup copy),
`overview/` (before/after, 12 sizes), `contact-sheets/`.

## 22. Remaining limitations

- Unconfirmed professional claims (section 11) and the existing 59 placeholders / 3 drafts block release.
- Selective emphasis of accomplishments (section 8 of the brief) was **deferred**: it needs inline markup
  in YAML strings, disproportionate for this phase.
- Category switching can change a card's height (natural expansion, by design); below 1280 px this moves
  the content under it. No clipping, no nested scroll.
- Logos load lazily the first time their panel is shown (static files from this site, not data requests).
- `CategoryBrowser` is not in the dev-only preview page (neither is `Tabs`); the compact `Tag` is.
- Windows-only Next.js prefetch 404s (QA-01) remain; deploy builds on Linux. Safari itself not tested
  (Playwright WebKit only). Logo licensing judgement calls from REVAMP_06 are unchanged.

## 23. Final verdict

**Engineering readiness:** ready for review. All checks pass in three engines, the Overview is unchanged,
no dependencies, one small client boundary, strict content validation.
**Content readiness:** not ready for release: 13 practice descriptions need your confirmation, 13 practices
have no description, 33 tags are unconfirmed, and the existing release blockers are unchanged.
**Visual fidelity:** matches the reference composition at desktop, landscape and portrait tablet and phone
(comparison sheets); differences are deliberate (real content, Geist, existing actions row, credits as
their own section, 12 px labels and no icons in the narrowest sidebar).
**Accessibility:** verified by automated axe (three engines), keyboard e2e, 200 % zoom and text-size checks;
manual screen-reader testing was not performed.

REVAMP_07 is complete and stopped for review. REVAMP_08 not started.

## Appendix: skills migration mapping

| Previous group | Technology | New category | Also in Core stack | Visual | Note |
|---|---|---|---|---|---|
| Programming languages | JavaScript (ES6+) | Languages |  | logo `javascript.svg` |  |
| Programming languages | TypeScript | Languages | yes | logo `typescript.svg` |  |
| Programming languages | Python | Languages | yes | logo `python.svg` (™) |  |
| Programming languages | SQL | Languages |  | neutral icon `database-search` |  |
| Programming languages | HTML5 | Languages |  | logo `html5.svg` |  |
| Programming languages | CSS | Languages |  | logo `css.svg` |  |
| Programming languages | Java | Languages |  | neutral icon `braces` |  |
| Programming languages | Ruby | Languages |  | logo `ruby.svg` |  |
| Programming languages | Rust | Languages |  | logo `rust.svg` |  |
| Frontend technologies | React | Frontend | yes | logo `react.svg` (linked) |  |
| Frontend technologies | Next.js | Frontend | yes | logo `nextjs.svg` |  |
| Frontend technologies | Redux | Frontend |  | logo `redux.svg` |  |
| Frontend technologies | Tailwind CSS | Frontend |  | logo `tailwindcss.svg` |  |
| Frontend technologies | GraphQL | Backend & APIs | yes | logo `graphql.svg` (linked) | moved |
| Frontend technologies | Storybook | Frontend |  | logo `storybook.svg` |  |
| Frontend technologies | Vue.js | Frontend |  | logo `vue.svg` |  |
| Frontend technologies | Webpack | Frontend |  | logo `webpack.svg` (linked) |  |
| Frontend technologies | Vite | Frontend |  | logo `vite.svg` |  |
| Frontend technologies | Sass / SCSS | Frontend |  | neutral icon `paintbrush` |  |
| Frontend technologies | TanStack Query | Frontend |  | logo `tanstack-query.svg` |  |
| Frontend technologies | Zod | Frontend |  | neutral icon `list-checks` |  |
| Backend and API development | Node.js | Backend & APIs | yes | logo `nodejs.svg` (linked) |  |
| Backend and API development | Ruby on Rails | Backend & APIs |  | neutral icon `train-track` |  |
| Backend and API development | FastAPI | Backend & APIs |  | logo `fastapi.svg` |  |
| Backend and API development | LLM APIs | AI & LLMs |  | neutral icon `brain-circuit` | moved |
| Backend and API development | REST APIs | Backend & APIs |  | neutral icon `network` |  |
| Backend and API development | PostgreSQL | Testing & data |  | neutral icon `database` | moved |
| Backend and API development | OAuth 2.0 | Backend & APIs |  | neutral icon `key-round` |  |
| Backend and API development | Express.js | Backend & APIs |  | logo `express.svg` (linked) |  |
| Backend and API development | Django | Backend & APIs |  | neutral icon `globe` |  |
| Backend and API development | Spring Boot | Backend & APIs |  | neutral icon `server-cog` |  |
| Cloud and development tools | AWS (S3, EC2, Lambda) | Cloud & tools |  | neutral icon `cloud` |  |
| Cloud and development tools | Docker | Cloud & tools |  | neutral icon `container` |  |
| Cloud and development tools | Infrastructure as Code (IaC) | Cloud & tools |  | neutral icon `layers` |  |
| Cloud and development tools | Buildkite | Cloud & tools |  | logo `buildkite.svg` |  |
| Cloud and development tools | Git | Cloud & tools |  | logo `git.svg` |  |
| Cloud and development tools | GitHub Actions | Cloud & tools |  | neutral icon `workflow` |  |
| Cloud and development tools | Google Cloud Platform (GCP) | Cloud & tools |  | neutral icon `cloud-cog` |  |
| Cloud and development tools | Kubernetes | Cloud & tools |  | logo `kubernetes.svg` (linked) |  |
| Cloud and development tools | Jenkins | Cloud & tools |  | logo `jenkins.svg` |  |
| Cloud and development tools | Tauri | Cloud & tools |  | neutral icon `app-window` |  |
| Testing, analytics and observability | Jest | Testing & data |  | logo `jest.svg` (linked) |  |
| Testing, analytics and observability | React Testing Library | Testing & data |  | neutral icon `test-tube-diagonal` |  |
| Testing, analytics and observability | Cypress | Testing & data |  | neutral icon `monitor-check` |  |
| Testing, analytics and observability | Postman | Testing & data |  | neutral icon `send` |  |
| Testing, analytics and observability | Datadog | Testing & data |  | logo `datadog.svg` |  |
| Testing, analytics and observability | Amplitude | Testing & data |  | neutral icon `chart-line` |  |
| Testing, analytics and observability | Web Vitals | Testing & data |  | neutral icon `gauge` |  |
| Testing, analytics and observability | WCAG | Testing & data |  | neutral icon `accessibility` |  |
| Testing, analytics and observability | Playwright | Testing & data |  | neutral icon `mouse-pointer-click` |  |
| Testing, analytics and observability | Vitest | Testing & data |  | logo `vitest.svg` |  |
| Testing, analytics and observability | PagerDuty | Testing & data |  | neutral icon `siren` |  |
| Testing, analytics and observability | Optimizely | Testing & data |  | neutral icon `split` |  |
| Artificial intelligence & LLMs | OpenAI GPT / ChatGPT | AI & LLMs |  | neutral icon `message-square-text` |  |
| Artificial intelligence & LLMs | Anthropic Claude | AI & LLMs |  | neutral icon `message-square-text` |  |
| Artificial intelligence & LLMs | Google Gemini | AI & LLMs |  | neutral icon `message-square-text` |  |
| Artificial intelligence & LLMs | Meta Llama | AI & LLMs |  | neutral icon `cpu` |  |
| Artificial intelligence & LLMs | DeepSeek | AI & LLMs |  | neutral icon `cpu` |  |
| Artificial intelligence & LLMs | Qwen | AI & LLMs |  | neutral icon `cpu` |  |
| Artificial intelligence & LLMs | Atlassian Rovo | AI & LLMs |  | neutral icon `bot` |  |
| Artificial intelligence & LLMs | GitHub Copilot | AI & LLMs |  | neutral icon `code-xml` |  |
| Artificial intelligence & LLMs | Cursor | AI & LLMs |  | neutral icon `code-xml` |  |
| Artificial intelligence & LLMs | OpenAI Codex | AI & LLMs |  | neutral icon `square-terminal` |  |
| Artificial intelligence & LLMs | Ollama | AI & LLMs |  | neutral icon `server` |  |

### Former Additional technical skills (62)

| Previous group | Item | Destination | Placement |
|---|---|---|---|
| Software engineering & architecture | API Design | Engineering practices › Architecture | practice title (no description) |
| Software engineering & architecture | Component Architecture | Engineering practices › Architecture | practice title (with description) |
| Software engineering & architecture | Design Patterns | Engineering practices › Architecture | tag on “Component architecture” |
| Software engineering & architecture | Object-Oriented Programming | Engineering practices › Architecture | practice title (no description) |
| Software engineering & architecture | System Design | Engineering practices › Architecture | tag on “API design” |
| Software engineering & architecture | Separation of Concerns | Engineering practices › Architecture | tag on “Component architecture” |
| Software engineering & architecture | Modular Architecture | Engineering practices › Architecture | tag on “Component architecture” |
| Software engineering & architecture | Code Refactoring | Engineering practices › Architecture | practice title (with description) |
| Software engineering & architecture | SOLID Principles | Engineering practices › Architecture | tag on “Object-oriented programming” |
| Software engineering & architecture | Technical Documentation | Engineering practices › Collaboration | practice title (no description) |
| Frontend engineering | Responsive Web Design | Engineering practices › Frontend UI | tag on “Web accessibility” |
| Frontend engineering | Design Systems | Engineering practices › Frontend UI | tag on “Reusable component development” |
| Frontend engineering | Frontend Performance Optimization | Engineering practices › Frontend UI | practice title (with description) |
| Frontend engineering | State Management | Engineering practices › Frontend UI | tag on “Reusable component development” |
| Frontend engineering | Cross-Browser Compatibility | Engineering practices › Frontend UI | tag on “Web accessibility” |
| Frontend engineering | Web Accessibility | Engineering practices › Frontend UI | practice title (with description) |
| Frontend engineering | Reusable Component Development | Engineering practices › Frontend UI | practice title (with description) |
| Frontend engineering | Server-Side Rendering | Engineering practices › Frontend UI | tag on “Frontend performance optimization” |
| Frontend engineering | Static Site Generation | Engineering practices › Frontend UI | tag on “Frontend performance optimization” |
| Frontend engineering | Client-Side Rendering | Engineering practices › Frontend UI | tag on “Frontend performance optimization” |
| Software quality & testing | Unit Testing | Engineering practices › Quality & testing | practice title (with description) |
| Software quality & testing | Integration Testing | Engineering practices › Quality & testing | tag on “Unit testing” |
| Software quality & testing | End-to-End Testing | Engineering practices › Quality & testing | practice title (no description) |
| Software quality & testing | Regression Testing | Engineering practices › Quality & testing | tag on “End-to-end testing” |
| Software quality & testing | Test-Driven Development | Engineering practices › Quality & testing | practice title (no description) |
| Software quality & testing | Property-Based Testing | Engineering practices › Quality & testing | tag on “Test-driven development” |
| Software quality & testing | Automated Testing | Engineering practices › Quality & testing | tag on “Unit testing” |
| Software quality & testing | Code Reviews | Engineering practices › Collaboration | tag on “Agile / Scrum” |
| Software quality & testing | Debugging & Troubleshooting | Engineering practices › Quality & testing | practice title (with description) |
| Software quality & testing | Performance Benchmarking | Engineering practices › Quality & testing | practice title (no description) |
| DevOps & software delivery | CI/CD | Engineering practices › DevOps | tag on “Release management” |
| DevOps & software delivery | Dependency Management | Engineering practices › DevOps | tag on “Environment configuration” |
| DevOps & software delivery | Release Management | Engineering practices › DevOps | practice title (with description) |
| DevOps & software delivery | Containerization | Engineering practices › DevOps | tag on “Environment configuration” |
| DevOps & software delivery | Version Control | Engineering practices › DevOps | tag on “Release management” |
| DevOps & software delivery | Automated Builds | Engineering practices › DevOps | tag on “Release management” |
| DevOps & software delivery | Environment Configuration | Engineering practices › DevOps | practice title (with description) |
| DevOps & software delivery | Incident Management | Engineering practices › DevOps | practice title (no description) |
| AI engineering & automation | LLM API Integration | Engineering practices › AI & automation | practice title (no description) |
| AI engineering & automation | Prompt Engineering | Engineering practices › AI & automation | tag on “LLM API integration” |
| AI engineering & automation | Model Context Protocol (MCP) | Engineering practices › AI & automation | tag on “AI agent workflows” |
| AI engineering & automation | AI Agent Workflows | Engineering practices › AI & automation | practice title (no description) |
| AI engineering & automation | Structured LLM Outputs | Engineering practices › AI & automation | tag on “LLM API integration” |
| AI engineering & automation | Retrieval-Augmented Generation (RAG) | Engineering practices › AI & automation | practice title (no description) |
| AI engineering & automation | Embeddings | Engineering practices › AI & automation | tag on “Retrieval-augmented generation (RAG)” |
| AI engineering & automation | Local LLM Deployment | Engineering practices › AI & automation | practice title (no description) |
| AI engineering & automation | AI-Assisted Development | Engineering practices › AI & automation | practice title (no description) |
| AI engineering & automation | Workflow Automation | Engineering practices › AI & automation | tag on “AI-assisted development” |
| AI engineering & automation | Human-in-the-Loop Workflows | Engineering practices › AI & automation | tag on “AI agent workflows” |
| AI engineering & automation | Multi-Agent Systems | Engineering practices › AI & automation | tag on “AI agent workflows” |
| Product analytics & experimentation | A/B Testing | Engineering practices › Product analytics | practice title (no description) |
| Product analytics & experimentation | Feature Flags | Engineering practices › Product analytics | tag on “A/B testing” |
| Product analytics & experimentation | Event Tracking | Engineering practices › Product analytics | practice title (with description) |
| Product analytics & experimentation | Product Analytics | Engineering practices › Product analytics | tag on “Event tracking” |
| Product analytics & experimentation | Google AdSense | Technical skills › Testing & data | technology, neutral icon `megaphone` |
| Product analytics & experimentation | Error Monitoring | Engineering practices › Product analytics | practice title (with description) |
| Project management & collaboration | Atlassian Jira | Technical skills › Cloud & tools | technology, neutral icon `square-kanban` |
| Project management & collaboration | Atlassian Confluence | Technical skills › Cloud & tools | technology, neutral icon `book-open-text` |
| Project management & collaboration | Agile / Scrum | Engineering practices › Collaboration | practice title (with description) |
| Project management & collaboration | Sprint Planning | Engineering practices › Collaboration | tag on “Agile / Scrum” |
| Project management & collaboration | Technical Requirements Analysis | Engineering practices › Collaboration | tag on “Cross-functional collaboration” |
| Project management & collaboration | Cross-Functional Collaboration | Engineering practices › Collaboration | practice title (with description) |

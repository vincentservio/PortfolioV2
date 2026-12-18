# Contributing

This guide is for anyone changing the portfolio, from a first-time intern to the owner. The rules
behind it are in [docs/ENGINEERING_STANDARDS.md](docs/ENGINEERING_STANDARDS.md).

## Getting started

1. Install [pnpm](https://pnpm.io/installation) 12 or newer. You do not need a specific Node version:
   `pnpm install` downloads the pinned one (see [ADR 0006](docs/adr/0006-project-pinned-node-runtime.md)).
2. Run `pnpm install`.
3. Run `pnpm exec playwright install chromium` once, for browser tests.
4. Run `pnpm dev` and open http://localhost:3000.

Always run tools through `pnpm` (`pnpm exec <tool>`), so they use the project's Node version.
Use `pnpm view <package>` rather than `npm view`. Inside this repository, npm enforces
`devEngines` against your global Node version and refuses to run unless it matches.

### Development server

`pnpm dev` starts Next.js with Turbopack.

- **SCSS and TSX changes** update in the browser without a reload. That includes edits to `src/styles/_vars.scss`.
- **YAML changes** need a browser refresh. Content is read from disk when the page renders, so the
  bundler does not watch those files.
- A content error shows as an error overlay naming the file and field. Fix the YAML and refresh.
- `pnpm test:e2e` tests the production export in `out/`. After changing content or code, run `pnpm build`
  first, or the browser tests compare current content with a stale build.

## Running checks

Run `pnpm check` before opening a pull request. It runs the same steps as CI, in the same order:

```
content:validate → format:check → lint → lint:styles → typecheck → test → build → test:e2e
```

If formatting fails, run `pnpm format`. Each step is also available on its own (see `README.md`).

## Repository structure

```
content/copy/       Short interface copy (headings, labels, calls to action, metadata)
content/data/       Structured records (profile, and later experience, projects, metrics)
src/app/            Routes. Each page.tsx loads content and composes components.
src/components/     Presentational components (added in BUILD_ORDER_02): ui/, layout/, portfolio/
src/lib/content/    Content schemas, YAML parsing, loading and placeholder detection
src/styles/         _vars.scss (tokens), _reset.scss, _typography.scss, globals.scss
scripts/            Content validation CLI and the static server used by browser tests
tests/integration/  Tests across layers (real content files and the loaders)
tests/e2e/          Playwright browser tests
docs/               Requirements, standards, design system, architecture, ADRs
```

## Smart and dumb components

|                                 | Route components (`src/app/**/page.tsx`)           | Presentational components (`src/components/**`)           |
| ------------------------------- | -------------------------------------------------- | --------------------------------------------------------- |
| Loads content                   | Yes, by calling `getProfile()` and similar loaders | **Never**                                                 |
| Reads files or imports `node:*` | Through the loaders only                           | **Never**                                                 |
| Receives                        | Route params                                       | Typed props                                               |
| State                           | None (Server Component)                            | Small local UI state only, when it is the component's job |

A route component **is** the container. Do not add a separate container component on top of it.

```tsx
// src/app/page.tsx (smart): loads content and passes props
const profile = getProfile();
return <ProfileHero name={profile.name} professionalTitle={profile.professionalTitle} />;

// src/components/portfolio/ProfileHero/ProfileHero.tsx (dumb): renders props
export function ProfileHero({ name, professionalTitle }: ProfileHeroProps) { … }
```

## Adding components

1. Check [docs/COMPONENT_INVENTORY.md](docs/COMPONENT_INVENTORY.md) and `src/components/` first.
   If composing existing components works, do that instead.
2. Write the component's single responsibility in one sentence. If you need the word "and", it may be two components.
3. Create a colocated folder:
   ```
   src/components/portfolio/ProjectCard/
     ProjectCard.tsx          named export: export function ProjectCard
     ProjectCard.module.scss
     ProjectCard.test.tsx
   ```
   Do not add an `index.ts`. Import the component directly:
   `import { ProjectCard } from "@/components/portfolio/ProjectCard/ProjectCard";`
4. Add `"use client"` only if the component itself needs browser interactivity.
5. Add a row to the component inventory.

Prop conventions:

- Text arrives as props (`title`, `label`, `children`) loaded from YAML by the route. Components never hardcode copy.
- Choose a named `variant` (`"primary" | "secondary"`) over boolean flags (`isPrimary`).
- Accept `className` only so a page can position the component (for example its grid placement), not to restyle it.
- Never accept `style`. Components that spread native attributes use `Omit<…, "style">`.
- Combine classes with `joinClassNames(styles.card, styles[variant], className)` from `@/lib/joinClassNames`.

## Reusing components

Prefer composition over configuration. A `Card` that accepts `children` is better than a `Card` with
`isFeatured`, `hasImage` and `showMetrics` flags. When two components share real behavior, extract it.
When they only look similar, sharing tokens is usually enough.

Use the existing pieces:

| You need…                       | Use                                                         |
| ------------------------------- | ----------------------------------------------------------- |
| An action                       | `<Button variant="primary">` (never for navigation)         |
| A link that looks like a button | `<ButtonLink href="/resume">`                               |
| An icon-only action             | `<IconButton icon={Copy} label={copy.copyLabel} />`         |
| A surface                       | `<Card variant="elevated" as="article">`                    |
| A label or status               | `<Tag>` or `<StatusBadge tone="success">`                   |
| A section title or a page title | `<SectionHeading>` (h2/h3) or `<PageHeader>` (h1)           |
| A page layout                   | `<BentoGrid>` with `grid-column: span N` in the page's SCSS |

Icons come from `lucide-react`: `import { Copy } from "lucide-react";`. Lucide hides icons from screen
readers by default. Give every icon-only control a text label through props.

## Component preview

Run `pnpm dev` and open http://localhost:3000/preview to see every shared component and variant with
the real tokens. The route file is `src/app/preview/page.dev.tsx`. Next.js recognizes the `.dev.tsx`
extension only on the development server (see `next.config.ts`), so the preview never appears in
`pnpm build` or `out/`. Add a variant to the preview when you add one to a component. Its copy lives in
`content/copy/preview.yaml`.

## Naming conventions

The full table is in [ENGINEERING_STANDARDS.md](docs/ENGINEERING_STANDARDS.md#naming). In short:
PascalCase for components and types, camelCase for variables, CSS classes and YAML keys, `is` or `has`
for booleans, `handle…` for handlers, `on…` for callback props, and kebab-case for URLs. Choose names that say
what something _is_ (`featuredProject`), not what it is made of (`data`).

## Editing YAML content

- Copy (headings, labels, button text, metadata) goes in `content/copy/<page>.yaml`.
- Facts about you (profile, experience, projects) go in `content/data/<topic>.yaml`.
- **Navigation** labels and order live in `content/copy/navigation.yaml`. Each of the five ids
  (`overview`, `projects`, `demos`, `writing`, `resume`) must appear exactly once. The id fixes the
  route, so YAML never contains primary navigation routes.
- **Social and contact links** live in `content/data/socials.yaml`. Their `href` must be an `https://` or
  `mailto:` URL. Until you have one, keep the placeholder and the link shows as "not yet available".
  The destination rules are in `src/lib/destinations.ts`.
- Keys are camelCase. Unknown keys are rejected, so a typo produces an error instead of disappearing.
- **Placeholders** use the reserved marker `[PLACEHOLDER: Description]`. During development the site
  shows only the description, so keep it short and readable ("Job Title", "Your Name"). For example
  `name: "[PLACEHOLDER: Your Name]"`. Other bracketed text, such as `API_KEY=[REDACTED]` or `array[index]`,
  is ordinary content. Quote any value that begins with `[`. Otherwise YAML reads it as a list and
  validation fails with "expected string, received array".
- **Every** piece of visible or announced text comes from YAML. That includes element text and the
  `aria-label`, `aria-description`, `alt`, `title` and `placeholder` attributes. Pass it in through props.
  ESLint rejects literal text in these places. `alt=""` is allowed for decorative images.
- Run `pnpm content:validate` after editing. Errors name the file and the field:
  ```
  content/data/profile.yaml: invalid content
    - professionalTitle: must not be empty
  ```
- Never invent employers, degrees, metrics or accomplishments. See [docs/CLAIMS_LEDGER.md](docs/CLAIMS_LEDGER.md).
- **Words that must not break** in a large heading, such as "UTF-8": type a non-breaking hyphen (U+2011, `‑`)
  instead of `-` in that word, and say so in a YAML comment. Use it only where a break would strand a
  fragment; ordinary hyphenated words may wrap. Do not add CSS or scripts for this.

### Adding a content file

1. Create the YAML file.
2. Add a strict schema to the matching module in `src/lib/content/schemas/` (site, professional, projects,
   demos or writing) and export its type with `z.infer`. Shared building blocks are in `schemas/shared.ts`.
3. Register the file in `CONTENT_FILES` in `src/lib/content/contentFiles.ts` and add a `getX()` loader to
   `src/lib/content/loadContent.ts`. Checks across files belong in `releaseChecks.ts`, never in the loaders.
4. Call the loader from a route component. The integration test validates the new file automatically.

## Editing centralized style variables

All shared values live in `src/styles/_vars.scss`. Change a value there and it changes everywhere.
To add a token, put it in the matching group with a camelCase name and document it in
[docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md). Add a token only for shared decisions. One-off
widths and grid placements stay in the component's stylesheet.

## Adding SCSS Modules

```scss
@use "@/styles/vars" as vars;

.projectTitle {
  color: vars.$textPrimary;
  font-size: vars.$fontSizeXl;

  @media (min-width: vars.$tablet) {
    font-size: vars.$fontSize2xl;
  }
}
```

- Write mobile styles first, then add `min-width` media queries.
- Use camelCase class names and nest no more than two levels.
- Colors come from `vars.` only. Stylelint rejects `#hex`, `red`, `rgb()` and similar elsewhere.
- z-index comes from `vars.$zIndex*`. Do not use `!important`. Never use the `style` prop.
- For a gradient border, use `<Card variant="featured">` rather than repeating the CSS (see DESIGN_SYSTEM.md).
- For a small uppercase label, a card's stretched title link or a list of cards, use the mixins in
  `src/styles/_mixins.scss` (`@use "@/styles/mixins" as mixins;`, then `@include mixins.eyebrow;` first in the
  rule). Add a mixin only when several modules repeat the same declarations.
- Label and value facts on a page use the `FactList` component, not new markup.

## Writing tests

| Kind        | Location                      | Environment                   | Test                                                                                                                               |
| ----------- | ----------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Unit        | `src/**/*.test.ts`            | Node                          | Pure logic: parsing, validation, formatting, filtering                                                                             |
| Component   | `src/**/*.test.tsx`           | jsdom                         | What a user sees and does: render with props, query by role or text                                                                |
| Integration | `tests/integration/*.test.ts` | Node                          | Real content files through the real loaders; navigation routes exist; the ESLint and Stylelint rules still reject what they should |
| Browser     | `tests/e2e/*.spec.ts`         | Chromium (desktop and mobile) | Recruiter workflows, accessibility (axe) and layout overflow                                                                       |

Browser test files:

- `smoke.spec.ts`: the overview renders, and unknown routes return 404.
- `app-shell.spec.ts`: on every route, axe passes and there is one h1. Also covers navigation and `aria-current`, the skip link, keyboard focus, and that the tab bar never covers content.
- `responsive.spec.ts`: no overflow and usable navigation from 320 to 1920 px, every public page at the review widths (including 1366 and 1536 px), plus bento grid placement.
- `layout-refinement.spec.ts`: the 404 page, adaptive catalog grids, the long-form and demonstration workspaces, résumé dates, contact columns, detail header spacing, mobile tab labels and footer.
- `helpers.ts`: `WCAG_TAGS`, `measureShell`, `addLongContentFixture` and `getModuleClass`, shared by the specs. Add a helper only when several specs measure the same thing.
- `static-export-server.spec.ts`: the test server itself.

- Query by role (`getByRole("heading", { level: 1 })`) rather than by class or test ID.
- A component that uses `usePathname` needs `vi.mock("next/navigation", …)` (see `PrimaryNavigation.test.tsx`).
- **Tests must pass for any valid content,** finished or not. Never expect a placeholder, a project name or a record
  count from `content/`. Smoke tests compare the page with the loaded content, and match names exactly
  (`exact: true`), because one name can contain another.
- **Test each state with controlled content.** For a missing portrait, an available recording or a draft,
  start from `createCompletedContent()` in `tests/fixtures/completedContent.ts` and change only what the scenario
  needs (see `src/app/contentScenarios.test.tsx` and `tests/integration/releaseCheck.test.ts`). It is synthetic and
  only ever written to a temporary folder. For layout, add the element in the test browser.
- If a browser test needs content that may not exist, call `test.skip` with a reason, and test the content state with
  controlled content. Do not let a condition skip the check silently.
- Test behavior, not implementation details. Do not add tests to raise a count.
- Visual regression screenshots are added in BUILD_ORDER_09, after the designs are stable.

## Adding a project and editing its case study

Each project has one record and one Markdown file:

1. **Record:** add an entry to `content/data/projects.yaml` with a new kebab-case `slug`, its `name`,
   `summary`, `status` (`planned`, `inDevelopment` or `completed`), `technologies` and `categories`
   (ids from the `categories` list at the top of that file; add a new category there first).
   Optional: `repositoryUrl` (a real public `https://` repository only), `illustration`, `architecture`.
2. **Case study:** create `content/case-studies/<slug>.md`. Each `## ` heading becomes a section and a
   table-of-contents entry, so keep headings plain text and unique. Do not use a `# ` heading: the page
   title comes from the record. Raw HTML is not rendered.
3. **Evidence:** to show a metric on the case study, give it `project: <slug>` in `content/data/metrics.yaml`.
4. **Overview (optional):** to show the project beside the featured one, add its slug to `overview` in
   `projects.yaml` (at most two). Every project is always in the catalog.
5. Run `pnpm content:validate`. It checks the record, that the Markdown file exists, that its headings are
   unique, and that every metric's `project` names a real slug. The page `/projects/<slug>` is generated
   by `pnpm build`; nothing else needs registering.

To remove a project, delete its record, its slug in `overview` and its Markdown file, then update anything that refers
to it. Validation reports a Markdown file without a record. See the
[owner content guide](docs/OWNER_CONTENT_GUIDE.md#remove-an-unfinished-project), which also covers articles.

Only include sections the project really has. A planned project describes the proposed problem, the
intended approach, its status and open questions, not results. Keep completed and planned work in
separate sections. Placeholder paragraphs (`[PLACEHOLDER: …]`) show as "To be written" and are listed
by `pnpm content:release-check`.

## Updating your professional information

The overview, the résumé and the contact page read the same files, so each fact is written once. No React
changes are needed. Run `pnpm content:validate` after editing.

| What                                | File                               | Notes                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name, title, headline, introduction | `content/data/profile.yaml`        |                                                                                                                                                                                                                                                                                                                                          |
| Availability and role preferences   | `content/data/profile.yaml`        | `availability.label` (shown everywhere), `availability.isOpenToOpportunities` (the dot color; the label always carries the meaning), `rolePreferences` (contact page; delete if not wanted)                                                                                                                                              |
| Experience                          | `content/data/experience.yaml`     | Most recent first. `overview` lists the one or two position ids the overview shows; the résumé shows every position. `start`/`end` as `YYYY-MM`, `end: present` for a current role. `summary` is the overview line; `location`, `employmentType`, `description`, `achievements` and `technologies` appear on the résumé and are optional |
| Skills                              | `content/data/skills.yaml`         | Put each skill in one `groups` entry; list the few the overview card should show in `overview`                                                                                                                                                                                                                                           |
| Education and certifications        | `content/data/qualifications.yaml` | Leave a list empty (`[]`) to hide its section. `credentialUrl` must be a public `https://` page                                                                                                                                                                                                                                          |
| Email, LinkedIn, GitHub             | `content/data/socials.yaml`        | `https://` profile URLs and `mailto:name@example.com`. Until a value is real, keep the placeholder: it shows as "not available", never as a broken link                                                                                                                                                                                  |

**Résumé PDF.** Export your résumé as a PDF and save it as `public/resume/<your-name>-resume.pdf` (kebab-case),
then add `resumeFile: /resume/<your-name>-resume.pdf` to `profile.yaml`. The "Download résumé (PDF)" action then
appears on the résumé and contact pages. To replace it, overwrite the file (or change the name in both places).
To remove it, delete the line and the file. `pnpm build` fails if the line names a file that does not exist. Any
file in `public/` can be downloaded by anyone who knows its address, linked or not, so only put the public
version of your résumé there.

**Printing.** Visitors can print the résumé page (or save it as PDF) from the browser. The printed version drops
the site navigation, uses dark text on white and shows link addresses.

To check the printed résumé after a change, print it to real PDFs (REVAMP_07.1): run `pnpm build`, start
`pnpm serve:export` in a second terminal, then run `pnpm qa:resume-print`. It writes two Letter PDFs to
`test-results/resume-print/`, as the page opens and after choosing other skills and practices categories; both
should contain the same text, on white paper, with every technology and practice once. Open them and look at
every page. These are QA files: never use one as the downloadable résumé. (A browser screenshot with print media
is not enough: a capture must print with print media, which this command does.)

**Contact.** There is no contact form: email opens the visitor's own mail app. Do not publish a private address,
phone number or anything you have not approved for the public site.

## Writing and publishing an article

Each article has one metadata record and one Markdown body. No React changes are needed.

1. **Record:** add an entry to `content/data/articles.yaml`:

   ```yaml
   - slug: utf8-boundary-failures # kebab-case; the page is /writing/utf8-boundary-failures
     title: Debugging UTF-8 Boundary Failures in Rust
     summary: One or two sentences for the catalog card and search results.
     topics: [rust, debugging] # ids from the topics list at the top of the file
     status: draft
     project: clipboard-security-sanitizer # optional: links to that case study
     relatedArticles: [security-critical-sanitizer-testing] # optional
   ```

   Exactly one article has `isFeatured: true`. Add a new topic to `topics` before using it.

2. **Body:** create `content/articles/<slug>.md`. Each `## ` heading becomes a section and a table-of-contents
   entry (plain text, unique). Do not use a `# ` heading; the title comes from the record. Use fenced code
   blocks (` ```rust `) for code. Links may be `#section`, `/internal/path`, `https://` or `mailto:`.
   Images and raw HTML are not supported. Only publish code you own and are allowed to share, with synthetic
   credentials.

3. **Placeholders:** replace every `[PLACEHOLDER: …]` paragraph with real writing. Until then it shows as
   "To be written" and `pnpm content:release-check` lists it with its line number.

4. **Publish:** when the article is finished and reviewed, set `status: published` and add the real
   `publishedOn: YYYY-MM-DD` (and later `updatedOn` when you revise it). Run `pnpm content:validate`.

**Draft policy.** Drafts are built and exported so you can preview them, and they are labeled "Draft" on every
page with a notice that their findings are unconfirmed. `pnpm content:release-check` fails while any article is a
draft, so a public release contains only published articles: publish each draft or delete its record and file
first. An exported page is public to anyone who has its address, linked or not; never put private material in the
repository.

## Adding a recorded demonstration

Demonstrations are listed in `content/data/demos.yaml`; each one shows a project (`project: <project slug>`)
and gets the page `/demos/<slug>`. Until a recording exists, keep `availability: planned`: the page shows
"This recording has not been made yet." and no player. No React code changes are needed to add a recording.

**Files.** Put media in `public/`, with kebab-case names:

| File                               | Folder           | Recommended                                                                                                                                                                                                                                                                                     |
| ---------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Video                              | `public/videos/` | MP4 (H.264 video, AAC audio), 1920 × 1080 or 1280 × 720, 30 fps, 1–3 minutes, under about 25 MB. Optionally also a WebM (VP9) of the same recording, listed **after** the MP4 in `sources` (QA-05: a browser that reports WebM support but cannot decode it may stall instead of falling back). |
| Poster (first frame, card image)   | `public/images/` | JPEG or WebP, 1280 × 720 (16:9), under about 200 KB                                                                                                                                                                                                                                             |
| Captions                           | `public/videos/` | WebVTT (`.vtt`) with the same name as the video                                                                                                                                                                                                                                                 |
| Short animation (instead of video) | `public/images/` | GIF under about 5 seconds, plus a still PNG/JPEG frame of the same size                                                                                                                                                                                                                         |

**Example.** Record `sanitizer-walkthrough.mp4`, export a still frame as `sanitizer-walkthrough.jpg` and write
`sanitizer-walkthrough.vtt`, then:

```yaml
- slug: clipboard-security-sanitizer-walkthrough
  project: clipboard-security-sanitizer
  title: Clipboard Security Sanitizer walkthrough
  summary: Copying text with a synthetic API key and pasting the redacted result.
  availability: available
  media:
    type: video
    sources: [/videos/sanitizer-walkthrough.mp4]
    poster: /images/sanitizer-walkthrough.jpg
    captions: { src: /videos/sanitizer-walkthrough.vtt, language: en, label: English }
    duration: "1:45" # minutes:seconds of the real file
    hasAudio: true # narration or meaningful sound; false for a silent screen recording
  recordedOn: 2026-12-01
  walkthrough:
    - Copy sample text that contains a synthetic API key.
    - The sanitizer flags the key and replaces it.
    - Paste the redacted text.
```

Run `pnpm content:validate`. It rejects a recording marked available without media, media on a planned
recording, a video with audio but no captions, a silent video with neither captions nor a `transcript`, a video
that does not state `hasAudio`, files outside `public/videos/` or `public/images/`,
remote URLs, `..` in paths, unsupported formats, a malformed duration, and any listed file that does not
exist in `public/`. `pnpm build` fails for the same missing files, so a broken player is never published.

**Accessibility.** A video with audio (`hasAudio: true`) needs synchronized captions; a `transcript` is welcome as
an extra, but it does not replace captions. A silent recording (`hasAudio: false`) needs captions or a
`transcript` (plain text in the record, shown on the page) that describes what happens. Players use native controls, never autoplay, and load only the duration and first
frame until someone presses play. An animation is shown as its still frame and plays only when the visitor
opens "Play the animation". Give every animation meaningful `alt` text.

**Privacy.** Use synthetic credentials and sample data only. Never record real secrets, clipboard contents,
customer data or private repositories. Everything in `public/` is published.

## Preparing a release

1. Replace every placeholder, or remove optional fields you do not have.
2. Run `pnpm content:release-check`. It must exit 0 and report no remaining placeholders or drafts. A passing
   `pnpm check` or `pnpm build` is **not** release readiness: both allow placeholders during development.
3. Update [docs/CLAIMS_LEDGER.md](docs/CLAIMS_LEDGER.md) for every published claim.
4. Run `pnpm check`.
5. Build the deployment export on Linux (as CI does). Next.js 16.4.6 builds on Windows write the route prefetch
   payloads to the wrong file names (QA-01 in `docs/reviews/BUILD_ORDER_09_QA_REPORT.md`). A Windows build is
   fine for local work, where the prefetch test is an expected failure, but never deploy one.
6. Deployment is defined in BUILD_ORDER_10. Until then, do not deploy.

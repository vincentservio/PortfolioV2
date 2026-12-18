# Architecture

This document describes what is **implemented** as of BUILD_ORDER_02. Planned work is labeled as planned.

## Overview

```mermaid
flowchart LR
  yaml["content/**/*.yaml"] --> load["src/lib/content/loadContent.ts<br/>(readFileSync)"]
  load --> parse["parseContent.ts<br/>(yaml + Zod schema)"]
  parse -->|typed content| route["Route components<br/>src/app/**/page.tsx"]
  route -->|props| ui["Presentational components<br/>src/components/**"]
  route --> build["next build<br/>output: export"]
  scss["src/styles/_vars.scss"] --> modules["*.module.scss"]
  modules --> build
  build --> out["out/ (static HTML, CSS, JS)"]
```

Everything to the left of `out/` runs at **build time**. The browser receives only static files.

## Layers

| Layer           | Location                                 | Responsibility                                                                               |
| --------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------- |
| Content         | `content/copy/`, `content/data/`         | Owner-editable YAML. Copy and structured data are kept separate.                             |
| Content loading | `src/lib/content/`                       | Read, parse, validate and type the content. Runs on the server or at build time only.        |
| Routes          | `src/app/`                               | Server Components that load content and compose the page (the smart layer)                   |
| Components      | `src/components/{ui,layout}/`            | Presentational components that receive props (the dumb layer). See `COMPONENT_INVENTORY.md`. |
| Styles          | `src/styles/`, colocated `*.module.scss` | Tokens, reset, typography, component styles                                                  |
| Scripts         | `scripts/`                               | Content validation CLI and the static server for browser tests                               |

## Content pipeline

| File               | Responsibility                                                                                                                                                                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schemas/`         | Strict Zod schemas and the TypeScript types derived from them, by area: `shared.ts` (building blocks), `routes.ts`, `site.ts`, `professional.ts`, `projects.ts`, `demos.ts`, `writing.ts`. `index.ts` re-exports them, so imports stay `@/lib/content/schemas`. |
| `parseContent.ts`  | Parse YAML and validate it against a schema. Throws `ContentError` with the file path and each invalid field. Pure, with no filesystem access.                                                                                                                  |
| `contentFiles.ts`  | The `CONTENT_FILES` registry (path → schema) and `readContentFile`                                                                                                                                                                                              |
| `loadContent.ts`   | One typed `get…()` loader per file. `getSocialLinks()` also turns placeholder destinations into `null`. Re-exports the registry and the Markdown readers, so route imports stay `@/lib/content/loadContent`.                                                    |
| `markdown.ts`      | Long-form Markdown: `getCaseStudy`, `getArticleBody` and their heading and link checks (`findMarkdownProblems`)                                                                                                                                                 |
| `releaseChecks.ts` | Checks across files for `pnpm content:validate` and the release check: `findContentReferenceErrors`, `findLongFormPlaceholders`, `findDraftArticles`. Depends on the loaders; the loaders never import it.                                                      |
| `placeholders.ts`  | Detects the reserved `[PLACEHOLDER: …]` marker for the release check, and formats markers as short descriptions for display                                                                                                                                     |
| `headings.ts`      | Extracts a case study's `## ` headings and turns them into anchors, so the table of contents and the rendered headings agree                                                                                                                                    |

The split (BUILD_ORDER_08) only moved code: no behavior changed, and `tests/integration/moduleOrganization.test.ts`
keeps the public import paths and the one-way dependencies in place. Every content file is listed once in `CONTENT_FILES`. The route loaders, `scripts/validate-content.ts`
and the integration tests all use that registry, so a file cannot be validated in one place and missed in another.

`getPortrait()` replaces a placeholder `portrait.src` with `null` and fails the build if a real path is missing from `public/`.
`getProjects()` returns the categories and the projects, split into the featured one and the rest. `getProject(slug)`,
`getCaseStudy(slug)` (reads `content/case-studies/<slug>.md`, rejects duplicate or formatted headings) and
`getProjectMetrics(slug)` serve the case study page. `findContentReferenceErrors()` checks links between files
(every project and article has its Markdown file and every Markdown file has its record; every `project` reference
is a real slug) and to files in `public/` (the portrait through `getPortrait()`, demonstration media and the résumé).
Both `pnpm content:validate` and `pnpm content:release-check` run it. A placeholder portrait passes it, and only the
release check rejects the placeholder. Markdown placeholders are found across line breaks
(`findPlaceholderLineNumbers`).

**Overview selections (CONTENT_COMPLETION_02).** Like `skills.yaml`, `experience.yaml` and `projects.yaml` have an
`overview` list: one or two position ids, and up to two supporting project slugs (never the featured one). The schemas
reject unknown, repeated or extra entries. `getOverviewPositions()` and `getOverviewProjects()` return them in
the listed order. `getExperience()` and `getProjects()` still return every record, for the résumé and the catalog. The
page adds a static class for zero or one supporting project, so the last row always fills its width.

**Private evidence.** `getMetrics()` and `getProjects()` remove `evidenceNote` (`withoutPrivateEvidence`), and the
page types (`Metric`, `Project`) do not have the field, so a private note cannot reach page props, HTML, React
Server Component payloads or client bundles. Only `scripts/validate-content.ts` reads the raw files.
`tests/e2e/private-evidence.spec.ts` scans every exported file for every stored note.

Loaders run on each call without caching. At build time that costs a few small file reads per page.
Add React `cache()` only if a measured build slowdown appears.

### Current content models

| File                   | Schema                                                                                                                                 | Used by                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `copy/common.yaml`     | `commonCopySchema`: `metadata` (title, title template, description), `skipLinkLabel`, `footer` labels                                  | `layout.tsx`                              |
| `copy/navigation.yaml` | `navigationCopySchema`: `primaryNavigation` (label and items with `id`, `label`; route added from the id), `contactAction`             | `layout.tsx` → Header                     |
| `copy/overview.yaml`   | `overviewCopySchema`: labels and internal link actions for the homepage cards                                                          | `page.tsx`                                |
| `copy/projects.yaml`   | `projectsCopySchema`: shared project labels (status, technologies, case study and demo actions), catalog copy and case study page copy | Overview, `/projects`, `/projects/[slug]` |

| `copy/preview.yaml` | `previewCopySchema`: sample copy for every component variant. **Development only** (`isDevelopmentOnly`: validated, but excluded from the release placeholder check). | `/preview` (dev server only) |
| `data/profile.yaml` | `profileSchema`: `name`, `professionalTitle`, `headline`, `introduction`, `availability` (`isOpenToOpportunities`, `label`), `portrait` (`src` in `public/` or a placeholder, `alt`), `engineeringPhilosophy` | Layout, `page.tsx` |
| `data/metrics.yaml` | `metricsSchema`: 1–4 metrics with `id`, `icon`, `value`, `label`, optional `project` (a slug), `claimStatus`, `evidenceUrl` or private `evidenceNote` (one required when verified) | `page.tsx`, `/projects/[slug]` |
| `data/skills.yaml` | `skillsSchema`: `defaultCategory`, optional `coreStack` (references to group skills), `groups` (`id`, `label`, `icon`, unique `skills`; a skill is defined in one group only) and `overview` (a selection; each must be in a group); `logos`, `icons`, `logoCredits` | Overview, `/resume` |
| `data/engineering-practices.yaml` (REVAMP_07, REVAMP_07.1) | `engineeringPracticesSchema`: `categories` (the records: `id`, `label`, `icon`, `practices`: `id`, `title`, optional `icon`, `description`, 1+ unique `tags` that never repeat the title); `defaultTopic`; `topics` (`id`, `label`, `name` containing the label, optional `category`, exactly 3 `groups` of practice ids with an `illustration`, an `icon` for framing drawings, and, in curated topics only, `title` and a `summary` that must be a passage of a referenced description). Unique ids; every record in exactly one category topic, from its own category; no repeated term in a group. `resolvePracticeTopics` (`src/lib/content/practiceTopics.ts`) combines the records for display | `/resume` |
| `data/experience.yaml` | `experienceSchema`: optional `totalExperience`, `overview` (1–2 position ids), `positions` with unique `id`, `role`, `organization`, `start` and `end` (`YYYY-MM` or placeholder; `end` may be `present`; end not before start), `summary` (overview), optional `location`, `employmentType`, `description`, `achievements`, `technologies` (résumé) | Overview, `/resume` |
| `data/qualifications.yaml` | `qualificationsSchema`: `education` (`qualification`, `institution`, optional `completed`, `description`) and `certifications` (`name`, `issuer`, optional `issued`, `credentialUrl` https); either list may be empty | `/resume` |
| `copy/resume.yaml`, `copy/contact.yaml` | Page copy for `/resume` and `/contact` (section titles, download label and missing-PDF note, contact labels and actions) | `/resume`, `/contact` |
| `data/projects.yaml` | `projectsSchema`: `categories` (`id`, `label`), `overview` (0–2 slugs, not the featured project) and projects with unique `slug`, `name`, `summary`, `status`, unique `technologies`, `categories` (known ids), `isFeatured` (exactly one), optional `repositoryUrl`, `illustration` and `architecture`, `claimStatus` | Overview, `/projects`, `/projects/[slug]` |
| `case-studies/<slug>.md` | Plain Markdown, one per project (not YAML, not in `CONTENT_FILES`). Shared metadata stays in `projects.yaml`, so the Markdown has no frontmatter. | `/projects/[slug]` |
| `copy/writing.yaml` | `writingCopySchema`: status labels, metadata labels, catalog and article copy (back link, draft notice, related labels) | `/writing`, `/writing/[slug]` |
| `data/articles.yaml` | `articlesSchema`: `topics` (`id`, `label`) and articles with unique `slug`, `title`, `summary`, `topics` (known ids), `status` (`draft` or `published`), `isFeatured` (exactly one), optional `project` (a project slug), `relatedArticles` (other slugs), `publishedOn` (required when published, forbidden for drafts) and `updatedOn` | `/writing`, `/writing/[slug]` |
| `articles/<slug>.md` | Plain Markdown article bodies, one per article, no frontmatter | `/writing/[slug]` |
| `copy/common.yaml` → `longForm` | Labels shared by every reading page: table-of-contents title, "To be written", code block name | Case studies, articles |
| `copy/common.yaml` → `dates` | `present` label and `locale` for month names, shared by the overview and the résumé | Overview, `/resume` |
| `copy/demos.yaml` | `demosCopySchema`: availability labels, catalog and detail copy, media messages (unavailable, no preview, fallback, download, play animation) | `/demos`, `/demos/[slug]` |
| `data/demos.yaml` | `demosSchema`: demos with unique `slug`, `project` (a project slug), `title`, `summary`, `availability` (`available` needs `media`; `planned` forbids it), optional `media` (video: 1–2 sources in `/videos/`, optional poster in `/images/`, optional WebVTT captions, `m:ss` duration, required `hasAudio`; or GIF with still, alt and size), `walkthrough`, `transcript`, `recordedOn`. A video with audio needs captions (a transcript is not enough); a silent video needs captions or a transcript. | Overview, case studies, `/demos`, `/demos/[slug]` |
| `copy/errors.yaml` | `errorsCopySchema`: `notFound` (`code`, `title`, `description`, `overviewAction`, `projectsAction`) | `not-found.tsx` (BUILD_ORDER_08) |
| `data/socials.yaml` | `socialsSchema`: `links` with `id`, `label` and `href` (an `https:` or `mailto:` URL, or a placeholder) | `layout.tsx` → Footer |

### Planned content models (not implemented)

Each will be defined in the phase that first renders it, so no schema is speculative. The rows below are the
original plan; every one has since been implemented (some under different file names) and is listed above.

| Phase | Files                                                                                                              | Notes                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| 05    | `copy/demos.yaml`                                                                                                  | Media paths, posters, captions and transcripts, all validated to exist in `public/` |
| 06    | `copy/writing.yaml`, `content/articles/*.md(x)`                                                                    | Frontmatter validated with Zod. MDX is trusted repository content only.             |
| 07    | `copy/resume.yaml`, `copy/contact.yaml`, `data/experience.yaml`, `data/education.yaml`, `data/certifications.yaml` | Résumé PDF path validated                                                           |

**Long-form Markdown.** Case studies and articles share one reader (`readMarkdownDocument` in `markdown.ts`):
headings must be plain text with unique anchors, links must be `#section`, an internal path, `https:` or `mailto:`
(the same policy as `src/lib/destinations.ts`), and images are rejected. They share one renderer (`MarkdownArticle`)
and one layout (`ArticleLayout`).

**Draft articles.** Drafts are generated and exported, so they can be previewed on a development build, and every
page labels them. `pnpm content:release-check` fails while any article is a draft, so a public release contains only
published articles. A draft is not private once exported: content that must stay private must not be in the repository.

**Professional content (BUILD_ORDER_07).** The overview and the résumé read the same records: `profile.yaml`
(also availability, `rolePreferences` and the optional `resumeFile`), `experience.yaml` (the overview shows the positions
in `overview` with their `summary`; the résumé shows every position with its details) and `skills.yaml` (the overview uses `overview`, the résumé `groups`). Contact destinations
come only from `socials.yaml`, validated by `src/lib/destinations.ts` (`mailto:` now requires one plain
`name@domain.tld` address). `getResumeFile()` returns null when no PDF is configured (no download is shown) and
fails the build when a configured file is missing from `public/resume/`, is not a regular file inside `public/`
(a folder, or a link leading outside), or does not start with the `%PDF-` signature (BUILD_ORDER_09; this catches a
renamed file, not a malformed or unsafe PDF). Portraits and demonstration media use the same regular-file check
(`isPublicFile` in `contentFiles.ts`). There is no contact form or backend.

**Print.** `src/styles/_print.scss` (loaded globally) hides the header and footer, prints dark text on white
(`$print*` tokens) and appends link destinations. The application window is screen-only, so printed pages are
never height-limited or clipped. The résumé prints in one column, without its download and contact actions.

**Demonstration media.** `getDemos()` fails the build if a demonstration names a file that is not in `public/`;
`findContentReferenceErrors()` reports the same for `pnpm content:validate`, plus demonstrations whose `project`
is not a project slug. Media is served as static files: no streaming, no external video service, no player library.

## Rendering

- `output: "export"` produces `out/` ([ADR 0001](adr/0001-static-first-rendering.md)). Every route
  (`/`, `/projects`, `/projects/<slug>` for each project, `/demos`, `/demos/<slug>` for each demonstration, `/writing`, `/writing/<slug>` for each article, `/resume`, `/contact`,
  `/_not-found`)
  is prerendered as static content. `projects/[slug]/page.tsx` lists its slugs in `generateStaticParams` and sets
  `dynamicParams = false`, so an unknown slug is a 404 file, not a request-time render. The same holds for demonstrations and
  articles. `src/app/not-found.tsx` renders the custom 404 inside the application shell and is exported as
  `out/404.html`; serving that file for unknown paths with a 404 status is the static host's job
  (`pnpm serve:export` does so locally; the production host is configured in BUILD_ORDER_10).
- Fonts come from the `geist` package through `next/font` and are self-hosted, with no request to Google at build time or run time.
- Client components: `PrimaryNavigation` reads `usePathname()` to set `aria-current`; `ProjectCatalog` holds the
  selected category in `useState`. The catalog's cards are server-rendered and passed in as elements, so filtering
  hydrates only the buttons and the show/hide logic. `CategoryBrowser` (REVAMP_07, Technical skills) and
  `TopicSwitcher` (REVAMP_07.1, Engineering practices) work the same way: the loaders (`getSkillCategories`,
  `getEngineeringPractices`) and every panel and row run on the server, and each client component holds only the
  selected id. `CategoryBrowser` also reads which control CSS displays (a `ResizeObserver`) to choose its ARIA roles. Markdown is rendered by `react-markdown` on the server only.
  Next.js prerenders that attribute into each exported page and keeps it current during client-side navigation.
- `next.config.ts` adds the `dev.tsx` page extension only for the development server, so the component
  preview at `src/app/preview/page.dev.tsx` exists on `pnpm dev` and is absent from `out/`.

## Application shell and navigation

`src/app/layout.tsx` is the smart shell. It loads `common`, `navigation`, `profile` and `socials` content
once, then renders:

```
SkipLink → Header (identity · PrimaryNavigation · contact ButtonLink) → <main id="main-content"> → Footer (SocialLinks)
```

- **One source for each navigation fact.** `content/copy/navigation.yaml` holds labels and order.
  `PRIMARY_NAVIGATION_ROUTES` (`schemas/routes.ts`) maps each of the five ids to its route. The schema
  requires every id exactly once, rejects an `href` in an item, and adds the route during parsing.
  `PrimaryNavigation` maps each id to its icon. `tests/integration/navigation.test.ts` fails if any
  route has no matching `src/app/**/page.tsx`.
- **Destination policy.** `src/lib/destinations.ts` defines `isInternalPath` and `isAllowedExternalUrl`.
  Content schemas use them at the YAML boundary, and `ButtonLink` uses `isInternalPath` to choose
  `next/link`. Allowed: plain internal paths, `https:` with a host, and `mailto:`. Rejected:
  protocol-relative URLs, backslashes, dot segments, `javascript:`, `data:`, `http:`, other schemes and credentials.
- **One navigation element.** The same `<nav>` is a header bar at `$desktop` and wider, and a fixed
  bottom tab bar below that. Nothing is duplicated or hidden, so there is no inactive copy to keep out
  of the tab order. The body's bottom padding equals the bar's height plus `env(safe-area-inset-bottom)`.
- **Desktop application window (BUILD_ORDER_03.1).** On a desktop-sized screen the shell is a fixed,
  viewport-tall grid and `<main>` is the one scroll container, so the header, navigation and footer never move
  and every route uses the same frame. It is CSS only (`$applicationWindow`, see `DESIGN_SYSTEM.md`). Next.js
  scrolls a newly opened page into view inside `main`, so pages open at the top, including after back and
  forward. No scroll-management code exists. `tests/e2e/application-window.spec.ts` covers it.
- **Current page.** `aria-current="page"` on the active link, styled from that attribute.
  Child routes (`/projects/example`) keep their section marked as current.

## Styling

See `DESIGN_SYSTEM.md` and [ADR 0003](adr/0003-namespaced-scss-tokens.md). `globals.scss` is imported once, in
`layout.tsx`. Component styles are SCSS Modules that `@use` the token file under the `vars` namespace.

## Quality gates

| Check                                 | Command                      | Tool                                                                    |
| ------------------------------------- | ---------------------------- | ----------------------------------------------------------------------- |
| Content schema                        | `pnpm content:validate`      | `scripts/validate-content.ts`                                           |
| Release readiness                     | `pnpm content:release-check` | Same script, `--release` (not run in CI, see `BUILD_ORDER.md` phase 10) |
| Formatting                            | `pnpm format:check`          | Prettier (TS, SCSS, YAML, Markdown, JSON)                               |
| TS and JSX lint                       | `pnpm lint`                  | ESLint with Next, React Hooks, jsx-a11y, import and typescript-eslint   |
| Style lint                            | `pnpm lint:styles`           | Stylelint with standard SCSS and token rules                            |
| Types                                 | `pnpm typecheck`             | `next typegen` + `tsc --noEmit`                                         |
| Unit, integration and component tests | `pnpm test`                  | Vitest (`unit` project in Node, `component` project in jsdom)           |
| Build and export                      | `pnpm build`                 | Next.js                                                                 |
| Browser smoke and accessibility       | `pnpm test:e2e`              | Playwright with axe on desktop and mobile Chromium, against `out/`      |
| All of the above                      | `pnpm check`                 |                                                                         |

CI (`.github/workflows/quality.yml`) runs the same scripts in the same order. A second job in the same
workflow, "Dependency audit", runs `pnpm audit` and fails on any known vulnerability (REVAMP_05.1).

## Directory layout

```
content/          YAML copy (copy/) and structured data (data/)
docs/             Standards, design system, ADRs, requirements, build order
scripts/          validate-content.ts, serve-static-export.ts
src/app/          Routes (Server Components) and their SCSS Modules; preview/ (dev only)
src/components/   ui/ (primitives) and layout/ (shell and grid), each in a colocated folder
src/lib/          content/ (schemas/, parsing, files, loaders, Markdown, release checks, placeholders) and joinClassNames.ts
src/styles/       _vars.scss (tokens), _mixins.scss, _reset.scss, _typography.scss, _print.scss, globals.scss
tests/integration Tests across layers (real content files and the loaders)
tests/e2e/        Playwright tests against the static export
.cursor/rules/    Concise AI-assistant rules that point to these documents
```

These directories from the target structure are created only when a phase needs them:
`src/components/portfolio/`, `src/hooks/`, `src/types/`, `public/`, `content/articles/` and `content/case-studies/`.
`src/lib/validation/` was folded into `src/lib/content/`, because validation exists only for content.

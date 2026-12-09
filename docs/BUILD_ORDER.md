# Build order

Work is split into phases, and each phase is a gate. Each phase starts only after explicit authorization
and ends with a phase report for review. Do not run several phases at once.

| Phase | Name                                | Status                                 |
| ----- | ----------------------------------- | -------------------------------------- |
| 01    | Application foundation              | Conditionally accepted                 |
| 01.1  | Foundation review and corrections   | Accepted                               |
| 02    | Design system and shared components | Accepted (visual fidelity conditional) |
| 03    | Overview homepage                   | Implemented, awaiting review           |
| 03.1  | Application window and scrolling    | Accepted                               |
| 03.2  | Compact dashboard refinement        | Accepted                               |
| 04    | Case studies                        | Accepted                               |
| 05    | Recorded demonstrations             | Accepted                               |
| 06    | Writing                             | Accepted                               |
| 07    | Experience, résumé and contact      | Accepted                               |
| 08    | Mobile and visual refinement        | Accepted                               |
| 09    | Quality assurance                   | Accepted                               |
| 10    | Deployment                          | Not authorized                         |

## 01 — Application foundation

Initialize the application, validate dependencies, establish the architecture, configure tooling, define the
token foundation and establish YAML content loading. See `ACCEPTANCE_CRITERIA.md`.

## 01.1 — Foundation review and corrections

Targeted corrections, with no redesign:

- An explicit `[PLACEHOLDER: …]` marker.
- Lint enforcement for copy attributes.
- Dev-server verification.
- A dependency reproducibility review.
- A static-server review.
- A design reference inventory.

See `ACCEPTANCE_CRITERIA.md`.

## 02 — Design system and shared components

UI primitives, layout components, desktop and mobile navigation, skip link, the responsive bento grid,
`_mixins.scss` (gradient border), `lucide-react`, navigation and social content, and component tests.
**Prerequisite:** design references added to `docs/references/`.

## 03 — Overview homepage

The bento homepage from the approved reference, built from reusable components and YAML. It introduces the claim-status schema.

## 03.1 — Application window and scrolling

On desktop, one viewport-contained shell for every route: the header, navigation and footer stay put and only
the main content scrolls. The overview fits one window at supported sizes. Mobile, short windows, zoom and
print keep ordinary page scrolling. See `ACCEPTANCE_CRITERIA.md`.

## 03.2 — Compact dashboard refinement

The overview fits common laptop windows (1440 × 900, 1536 × 864, 1600 × 900) through height-aware spacing,
concise display of placeholder content, and a narrowly corrected verified-claim rule. See `ACCEPTANCE_CRITERIA.md`.

## 04 — Case studies

The project catalog with category filtering and the `/projects/[slug]` case study pages, generated with
`generateStaticParams`. Case studies are plain Markdown (`content/case-studies/<slug>.md`) rendered on the server;
project metadata stays in `data/projects.yaml`. See `ACCEPTANCE_CRITERIA.md`.

## 05 — Recorded demonstrations

The demo catalog and `/demos/[slug]` pages (`content/data/demos.yaml`): native video with posters and captions or a
transcript, on-request animations, honest placeholders for planned recordings, and media validation. See `ACCEPTANCE_CRITERIA.md`.

## 06 — Writing

The writing catalog and `/writing/[slug]` article pages: metadata in `content/data/articles.yaml`, Markdown bodies in
`content/articles/`, rendered by the shared `MarkdownArticle` and `ArticleLayout`. Drafts are labeled and block a
release. See `ACCEPTANCE_CRITERIA.md`.

## 07 — Experience, résumé and contact

The experience timeline, education, certifications, the résumé download, print styles and contact links.

## 08 — Mobile and visual refinement

Responsive completion across every target width, the custom 404 page and approved micro-interactions.
As authorized, this phase resolved the pre-BUILD_ORDER_08 audit findings (V1–V11) and reorganized the
content schemas and loaders into smaller modules, without new features or dependencies.

## 09 — Quality assurance

Architecture and code review, visual regression baselines, a manual accessibility audit, Lighthouse
measurement, a security review and content validation. As authorized, it was run as an independent QA review of
the release candidate; see `docs/reviews/BUILD_ORDER_09_QA_REPORT.md` (Lighthouse was not available, see the report).

## Content completion (before 10)

CONTENT_COMPLETION_01 added the owner content guide and checklist. CONTENT_COMPLETION_02 made the tests independent of
the current content, closed the release check gaps and added the overview selections. See `ACCEPTANCE_CRITERIA.md`.

**Local checkpoint (LOCAL_CHECKPOINT_01).** The initial local commit is a development checkpoint, not a release.
These findings block a public release, but not a local checkpoint: 119 placeholders, 3 draft articles and the
`cross-spawn` advisories (`DEPENDENCIES.md`, "Open security advisories"; SECURITY_PATCH_01 is still blocked by the
release-age policy).

## Portfolio V2 revamp (before 10)

The owner approved a new visual direction (V2) after the MVP. The revamp changes the presentation layer only and
runs in its own gated phases on the `design/portfolio-v2` branch; see
[`design-v2/REVAMP_BUILD_ORDER.md`](design-v2/REVAMP_BUILD_ORDER.md).

| Phase       | Name                                             | Status                       |
| ----------- | ------------------------------------------------ | ---------------------------- |
| REVAMP_01   | Design foundation and feasibility                | Accepted                     |
| REVAMP_02   | V2 design system, application shell and Overview | Engineering PASS             |
| REVAMP_02.1 | Targeted Overview visual refinement              | Implemented, awaiting review |
| REVAMP_03   | Secondary screens                                | Not authorized               |
| REVAMP_04   | Responsive refinement                            | Not authorized               |
| REVAMP_05   | Visual verification and regression QA            | Not authorized               |

## 10 — Deployment

Metadata, sitemap and robots files, the static hosting configuration, and the release check
(`pnpm content:release-check` must pass), followed by deployment and verification.

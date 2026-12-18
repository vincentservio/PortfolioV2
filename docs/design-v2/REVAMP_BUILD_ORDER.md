# Portfolio V2 — revamp build order

**Status (2026-12-02):** REVAMP_01 accepted; Gate 0 completed (19 reference images inspected, measurements in
`DESIGN_SPEC.md`); REVAMP_02 implemented on `design/portfolio-v2`, awaiting review. Each phase is a gate
that needs explicit authorization and ends with a phase report. Nothing is committed, pushed or deployed
without the owner's instruction.

| Phase               | Name                                     | Status                       |
| ------------------- | ---------------------------------------- | ---------------------------- |
| REVAMP_01           | Design foundation and feasibility        | Accepted                     |
| Gate 0              | Reference inspection                     | Complete                     |
| REVAMP_02           | Design system, shell and Overview        | Engineering PASS             |
| REVAMP_02.1         | Targeted Overview visual refinement      | Implemented, awaiting review |
| REVAMP_02.2         | ScriptBoard product showcase             | Implemented, awaiting review |
| REVAMP_02.3         | Content resilience and product media     | Implemented, awaiting review |
| REVAMP_03           | Secondary-screen implementation          | Accepted                     |
| REVAMP_04           | Responsive refinement                    | Accepted                     |
| REVAMP_05           | Visual verification and regression QA    | Accepted                     |
| REVAMP_05.1         | Final performance and release safeguards | Committed (`f603415`)        |
| FINAL_REFINEMENT_01 | Complete technology logo coverage        | Committed (`0050036`)        |
| REVAMP_06           | Résumé skills expansion and sections     | Implemented, awaiting review |

## Gate 0 — Reference inspection (before REVAMP_02)

1. The owner places the approved image at `docs/references/v2/overview-desktop.png`. It is git-ignored like the
   other references, so the owner keeps a backup.
2. Inspect it and replace every **[verify]** in `DESIGN_SPEC.md` with a measurement or an explicit interpretation.
   Cover the content width, margins, hero split, portrait size, sidebar span, radii, borders, header and footer.
3. Choose where the "Browse all projects" text action goes.
4. Add a V2 section to `docs/references/README.md`.

## REVAMP_02 — Overview implementation

Order matters: tokens first, so every later step uses the final palette.

1. **Tokens.** Update `_vars.scss` per `COMPONENT_MIGRATION.md` §2. Move every consumer by responsibility and delete
   the retired tokens in the same step.
2. **Primitives.** Restyle `Card`, `Button`, `Tag`, `SectionHeading` (+ `--section-heading-size`), `SkipLink`.
3. **Shell.** Restyle `Header`, `PrimaryNavigation`, `Footer`, `SocialLinks`. The application-window behavior is unchanged.
4. **Overview components.** Restyle `ProfileHero` (open), add the `ProjectMetrics` `framed` variant, and restyle
   `TechStack`, `ExperienceTimeline`, `FeaturedProject`, `ProjectCard` and `SummaryCard`.
5. **Composition.** Rewrite `src/app/page.tsx` and `page.module.scss`: four grid children, two wrappers, More
   Projects removed and the catalog link placed.
6. **Content contract.** Update `overview.yaml` and `schemas/site.ts` together (`moreProjects`).
7. **Tests.** Make the intentional updates listed below, in the same change as the code they describe.
8. **Docs.** Update `DESIGN_SYSTEM.md` (Direction, overview grid, contrast), `COMPONENT_INVENTORY.md`,
   `PRODUCT_REQUIREMENTS.md` (visual direction), `.cursor/rules/project-scope.mdc` ("do not redesign approved
   screens" must point at V2) and `BUILD_ORDER.md` (record the REVAMP phases).
9. Run the full `pnpm check`. All six containment targets must pass.

Expected files: `src/styles/_vars.scss`, `globals.scss`; `src/components/ui/{Card,Button,Tag,SectionHeading}/*`;
`src/components/layout/{Header,PrimaryNavigation,Footer,SocialLinks,SkipLink}/*.module.scss`;
`src/components/portfolio/{ProfileHero,ProjectMetrics,TechStack,ExperienceTimeline,FeaturedProject,ProjectCard,SummaryCard,RedactionPreview}/*`;
`src/app/page.tsx`, `src/app/page.module.scss`; `content/copy/overview.yaml`; `src/lib/content/schemas/site.ts`;
the tests below; the docs in step 8.

## REVAMP_03 — Secondary screens

Apply tokens and restraint rules to the catalog, case study, demo catalog, demo, writing catalog, article,
résumé, contact and 404 screens, following `DESIGN_SPEC.md` §9. There are no structural changes, and print
styles and native media and PDF behavior are untouched.

## REVAMP_04 — Responsive refinement

Tablet and `$desktop` (1024–1279) arrangements, zoom (200 %), short windows (< 640 px), 1366 × 768 scroll
behavior and the 2560 wide margin. A mobile art-direction pass follows **only if** a V2 mobile mockup is approved.

**Implemented (2026-12-10), awaiting review:** genuine technology logos in Core Skills and the résumé from one
configuration, logo credits, a defect scan of every route at ten sizes from 320 px to 2560 px, two touch-target
fixes (header home link, showcase recording link) and a valid synthetic poster. No redesign. Report:
`docs/reviews/REVAMP_04_REPORT.md`.

## REVAMP_05 — Visual verification and regression QA

Full `pnpm check`, axe on every route, contrast recheck of every new pairing, the six containment targets with
the current and completed-content fixtures, static export, release check, screenshots compared side by side with
the V2 reference, and a final report against this plan.

**Implemented (2026-12-10), awaiting review** as "Final engineering QA, security and release readiness": dependency
advisories resolved (lockfile only), Firefox and WebKit projects (`pnpm test:e2e:browsers`), a Linux build proving
the prefetch defect is Windows-only, real synthetic media (MP4, WebM, GIF), Range support in the preview server,
lab performance, accessibility and security reviews, logo license notices, the release checklist and
`docs/DEPLOYMENT.md`. No redesign. Report: `docs/reviews/REVAMP_05_REPORT.md`. **Accepted.**

## REVAMP_05.1 — Final performance and release safeguards

**Implemented (2026-12-10), awaiting review.** The Overview's first-visit font shift (lab CLS 0.21 at
1440 × 900) is fixed with per-weight, metric-matched fallback faces for Geist (`src/styles/_fonts.scss`,
`src/app/fonts.ts`): lab CLS 0.002, with Geist, the hero and all content unchanged (pixel-identical once Geist
loads). CI gains a "Dependency audit" job (`pnpm audit`). Report: `docs/reviews/REVAMP_05_1_REPORT.md`.

## FINAL_REFINEMENT_01 — Complete technology logo coverage

**Implemented (2026-12-14), awaiting review.** Every skill has a visual: 17 official logos (React, Python,
Node.js, GraphQL, CSS, Jest and Datadog added after re-reading each owner's terms) and 16 neutral Lucide icons,
from one shared configuration. No redesign. Sources and reasons: `TECHNOLOGY_LOGOS.md`. Report:
`docs/reviews/FINAL_REFINEMENT_01_REPORT.md`.

## REVAMP_06 — Résumé skills expansion and section reorganization

**Implemented (2026-12-15), awaiting review.** Education, Certifications and Selected projects move under
Experience on the left; Technical skills (six groups, 64 skills, each with a logo or neutral icon), a new
Additional technical skills section (seven groups, text only) and compact logo credits fill the right column.
Same design, tokens and type; the Overview is unchanged (byte-identical screenshots). Report:
`docs/reviews/REVAMP_06_REPORT.md`.

## REVAMP_07 — Résumé redesign and interactive skills

**Implemented (2026-12-16), awaiting review.** Experience-first résumé: one document surface (experience,
education, certifications, projects) at 7 / 10 beside a 3 / 10 sidebar from 1280 px, the sidebar cards side by
side below it from 1024 px, stacked below. Technical skills and Engineering practices become category browsers
(`CategoryBrowser`) with one category shown at a time; a native select on phones. New
`content/data/engineering-practices.yaml`; Core stack references existing skills. Overview unchanged. Report:
`docs/reviews/REVAMP_07_REPORT.md`.

## REVAMP_07.1 — All topics Engineering practices and print verification

**Implemented (2026-12-17), awaiting review.** Engineering practices becomes eight direct topic buttons (two
rows of four) over three illustrated rows per topic, from a YAML mapping onto the unchanged practice records;
switching never moves the card (shared subgrid rows). Technical skills keeps its browser, with ARIA roles that
follow the displayed control and 14 px labels. Compact résumé introduction, "Jump to" links below 1024 px, and
corrected print (real PDF verified). Report: `docs/reviews/REVAMP_07_1_REPORT.md`.

## Tests

**Must stay unchanged (functional):** navigation (`app-shell`, `navigation.test`, `PrimaryNavigation.test`),
application window (`application-window.spec`), static export and security (`static-export-server`,
`private-evidence`), catalog, demo, writing, résumé and contact specs, content and release-check integration
tests, Stylelint rule tests, axe checks, portrait regression tests, the evidence touch-target test and the
containment **targets** (`FIT_VIEWPORTS`).

**Legitimate updates (V1 layout or More Projects specific):**

| Test                                                                                         | Why                                                             | V2 replacement assertion                                                                                            |
| -------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `src/app/page.test.tsx` "names every bento card region"                                      | Lists `copy.moreProjects.title`                                 | Same regions minus More Projects. Separately, a link to `/projects` exists in `main`.                               |
| `src/app/contentScenarios.test.tsx` (overview projects, 0/1/2 projects)                      | Asserts the `moreProjects.action` link                          | Assert the catalog link from the new copy key, for every count                                                      |
| `tests/e2e/overview-dashboard.spec.ts` `SECTION_NAMES`                                       | Includes More Projects                                          | Remove it. The fit and containment loops are unchanged.                                                             |
| `tests/e2e/overview-dashboard.spec.ts` "with N supporting projects the last row has no gaps" | Clones `moreProjectsArea`; expects a one-row grid-wide last row | Clone a `ProjectCard` (or the philosophy card). Assert the lower row fills the **main column** with 0/1/2 projects. |
| `tests/e2e/responsive.spec.ts` "matches the reference rows on desktop"                       | V1 rows: metrics + tech stack beside the profile                | V2: metrics beside the hero; skills left of and level with the featured card; featured wider than the sidebar       |

**New V2 requirements to add:** the hero has no card surface (computed background is transparent); sidebar and
main columns end on the same line at ≥ 1280; the lower row stays inside the main column; violet is used only on
the allowed elements (a module-class check, not pixel sampling).

Tests stay content-independent: they read names from YAML and use the existing fixtures. Do not weaken a
threshold to make the redesign pass.

## Risks and feasibility concerns

1. **Missing reference (blocking).** All proportions are provisional until Gate 0.
2. **Sidebar height at 1536 × 864 and 1440 × 900.** Skills, plus experience with two positions, is estimated at
   ≈ 490 px against ≈ 486 px available. This is an estimate, not a measurement. Allowed mitigations, in order:
   put the card actions in the heading row (saves ≈ 50 px each); widen the sidebar span (fewer tag rows); compact
   spacing. Not allowed: hiding positions, truncating summaries or shrinking text.
3. **Hero headline at `$fontSize3xl`** may wrap to three lines with long real headlines. The fallback is
   `$fontSize2xl` at every desktop height (never a height-dependent text size).
4. **Metric tiles in a 4-column span** with long placeholder values: wrapping is allowed and is tested by the
   existing "content outside card" check.
5. **Process rules:** `.cursor/rules/project-scope.mdc` and `PRODUCT_REQUIREMENTS.md` still name V1 as the approved
   design. REVAMP_02 step 8 must update them, with the owner's agreement, so the rules do not contradict the work.
6. **Unresolved `cross-spawn` advisory:** unchanged and out of scope. No dependency or release-age change.

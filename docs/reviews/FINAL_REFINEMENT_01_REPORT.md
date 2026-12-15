# FINAL_REFINEMENT_01 — Complete technology logo coverage

**Date:** 2026-12-14. **Branch:** `update-clipboard`, from commit `f603415` (clean tree). Nothing committed,
pushed or deployed. Sources, licenses and per-skill reasons: [TECHNOLOGY_LOGOS.md](../design-v2/TECHNOLOGY_LOGOS.md).

## 1. Result

| Measure                                      | Before (`f603415`) | After            |
| -------------------------------------------- | ------------------ | ---------------- |
| Skills in `skills.yaml`                      | 33                 | 33 (unchanged)   |
| Official brand logos                         | 10                 | **17**           |
| Neutral concept icons                        | 0                  | **16**           |
| Skills with a visual                         | 10 / 33            | **33 / 33**      |
| Core Skills with a visual                    | 2 / 6              | **6 / 6** (logos) |
| Generic bullet (dot) markers                 | 23                 | 0                |
| New dependencies, external runtime requests  | —                  | none             |

The brief lists 34 skills; `skills.yaml` has 33 (6 + 6 + 7 + 6 + 8), and the brief's list matches them one for
one. Skill names, groups, order and the Overview selection are byte-for-byte unchanged.

**Added logos:** React, Python, Node.js and GraphQL (all four missing Core Skills), plus CSS, Jest and Datadog,
each previously rejected in REVAMP_04.

## 2. What changed in the reasoning

The REVAMP_04 review treated silence about portfolios, and logo-specific rules, as blocks. This review read each
policy's text again and separated copyright (the file) from trademark (the use):

- **React, GraphQL** (LF Projects) and **Node.js, Jest** (OpenJS Foundation): both policies forbid logos on sites
  "to promote your … services" without permission, but explicitly allow "a trademark or logo … as a link to the
  home page of the applicable project". The logos are now exactly that: links to react.dev, graphql.org,
  nodejs.org and jestjs.io, named after the skill for screen readers.
- **Python:** the PSF allows unaltered logos to refer to Python "without our prior approval"; REVAMP_04 rejected
  it over the required ™. The ™ is now drawn beside the logo.
- **CSS:** the logo is CC0; its non-binding 40 px guideline exempts "favicons or icons".
- **Datadog:** the press page publishes the icon with display rules and no permission clause; the white icon is
  used as its rules require.

Neutral icons replace logos only where an owner requires permission (Docker, AWS, GitHub Actions, Postman,
Amplitude, Cypress), where the terms are ambiguous (PostgreSQL), where no usable official file exists (Ruby on
Rails, OAuth 2.0, React Testing Library), or where the skill is a concept (SQL, LLM APIs, REST APIs, IaC, Web
Vitals, WCAG).

## 3. All 33 skills

| Skill | Visual | Asset source | License | Brand-usage considerations | Why a neutral icon |
| --- | --- | --- | --- | --- | --- |
| JavaScript (ES6+) | Logo | voodootikigod/logo.js | MIT | Community logo | — |
| TypeScript | Logo | typescriptlang.org/branding | Brand page | Unmodified, no endorsement | — |
| Python | Logo + ™ | python.org/community/logos | PSF policy | ™ required with the logo; PSF notice in credits | — |
| SQL | Icon `database-search` | Lucide | ISC | — | A language standard, no logo |
| HTML5 | Logo | w3.org/html/logo | CC BY 3.0 | Credit and license link | — |
| CSS | Logo | CSS-Next/logo.css | CC0 | 40 px guideline exempts icons | — |
| React | Logo, linked | react.dev repo `brand/logo_dark.svg` | CC BY 4.0 | LF Projects: logo only as a link to react.dev; React® notice | — |
| Next.js | Logo | vercel.com brand assets | Brand page | Required Vercel statement | — |
| Redux | Logo | reduxjs/redux `logo/` | CC0 | "use the originals" | — |
| Tailwind CSS | Logo | tailwindcss.com/brand | Brand page | No implied affiliation | — |
| GraphQL | Logo, linked | graphql.github.io brand logo | MIT | LF Projects: link to graphql.org; GraphQL™ notice | — |
| Storybook | Logo | storybookjs/brand | MIT | Free use for websites | — |
| Node.js | Logo, linked | openjs-foundation/artwork | OpenJS policy | Link to nodejs.org; Node.js® notice | — |
| Ruby on Rails | Icon `train-track` | Lucide | ISC | Referential use allowed | Only a 90 × 32 wordmark exists: unreadable at 20 px |
| FastAPI | Logo | fastapi/fastapi | MIT | No logo rules found | — |
| LLM APIs | Icon `brain-circuit` | Lucide | ISC | — | A category, not a product |
| REST APIs | Icon `network` | Lucide | ISC | — | An architectural style |
| PostgreSQL | Icon `database` | Lucide (Feather) | ISC / MIT | — | Unresolved: marks "should not be presented with other trademarks or logos" |
| OAuth 2.0 | Icon `key-round` | Lucide | ISC | — | Community logo has no stated license and no SVG |
| AWS (S3, EC2, Lambda) | Icon `cloud` | Lucide | ISC | — | Fair use "in plain text only (no logos)" |
| Docker | Icon `container` | Lucide | ISC | — | Logos only "following authorization"; 24 px minimum |
| Infrastructure as Code (IaC) | Icon `layers` | Lucide | ISC | — | A practice |
| Buildkite | Logo | buildkite.com/brand-assets | Brand page | Mark for small spaces; don't alter | — |
| Git | Logo | git-scm.com/community/logos | CC BY 3.0 | Credit and license link | — |
| GitHub Actions | Icon `workflow` | Lucide | ISC | — | Prior written permission required; no Actions logo |
| Jest | Logo, linked | jestjs/jest `jest-outline.svg` | MIT | OpenJS: link to jestjs.io | — |
| React Testing Library | Icon `test-tube-diagonal` | Lucide | ISC | — | Raster emoji-style artwork of unstated origin; no SVG |
| Cypress | Icon `monitor-check` | Lucide | ISC | — | Trademarks "only … with permission" |
| Postman | Icon `send` | Lucide | ISC | — | Logo use needs an approval request |
| Datadog | Logo | Datadog Logo_Assets.zip, white icon | Published asset | "Bits should always be white"; no modifications | — |
| Amplitude | Icon `chart-line` | Lucide | ISC | — | "Check with Amplitude before using our logo on websites" |
| Web Vitals | Icon `gauge` | Lucide | ISC | — | No logo for third-party use |
| WCAG | Icon `accessibility` | Lucide | ISC | — | W3C badges claim conformance; would mislead |

## 4. Unresolved licensing questions

1. **PostgreSQL:** whether "should not be presented with other trademarks or logos" covers a list of logos on one
   page or only combined marks. The policy names board@lists.postgres.ca for questions.
2. **Owner judgement calls** (kept, each one line to change): Next.js, Tailwind CSS, Buildkite and Datadog do not
   mention portfolios; the linked React, GraphQL, Node.js and Jest logos rely on the link clause.
3. **Word marks:** the LF Projects and OpenJS policies ask for ® or ™ after the first use of a registered name
   (React®, Node.js®). Skill names were not changed (out of scope); the credits carry the symbols. This applied
   before this phase as well.
4. **Safari** was not tested (Playwright WebKit only).

## 5. Implementation

- `skills.yaml`: `logos` entries may be `{ file, link?, symbol? }`; new `icons` map; seven credits added (old ones
  kept). Schema rejects a skill in both maps, an icon or logo for an unknown or placeholder skill, a non-https
  link and any symbol other than ™/®.
- One loader (`withLogo`) resolves logo, icon or nothing for both pages; `TechnologyName` renders all three. The
  REVAMP_04 dot is gone; the text-only fallback (empty 20 px slot) remains for an unconfigured skill.
- The SVG safety check now accepts comments before `<svg>` (Python and Datadog files), so official files stay
  unmodified; tests prove a comment cannot hide a script or a non-SVG file.
- `scripts/generate-technology-icon.ts` writes Lucide icons in the `$textSecondary` token; the first run caught
  two icons whose `currentColor` dots would have rendered black in `<img>`, fixed in the script.

## 6. Visual review

Production exports (before: `f603415`; after: this change), Chromium, reduced motion, in
`docs/screenshots/final-refinement-01/` (git-ignored), each as `<name>-before.png` and `<name>-after.png`:
`core-skills-1440x900`, `core-skills-1920x1080`, `core-skills-mobile-390`, `technical-skills-desktop-1440`,
`technical-skills-mobile-390`, `technical-skills-320`, `resume-full-1440x900`, `overview-1440x900`.

- **No unintended change:** full-page screenshots of all 9 routes at 6 viewports (1440, 1280, 1920, 768, 390,
  320), with Geist and with the fallback font, compared pixel by pixel: the 7 routes other than `/` and
  `/resume` are identical (84 of 84 comparisons).
- **Core Skills card:** identical size before and after at every viewport (349 × 155 at 1440 × 900, 430 × 159
  at 1920 × 1080, 358 × 171 CSS px at 390).
- **Technical skills:** the skill lists have the same height before and after (638 px at 1440, 651 at 390, 1072
  at 320). The section is taller only because the credits block grew with the seven required notices (434 → 809
  px at 1440).

## 7. Responsive and accessibility verification

- Overview containment (`overview-dashboard.spec.ts`, unchanged): no scrolling at 2560 × 1440, 1920 × 1080,
  1680 × 1050 and 1600 × 900; internal scrolling at 1536 × 864, 1440 × 900 and 1366 × 768; natural mobile
  scrolling. All pass in Chromium, Firefox and WebKit.
- New: at 320 and 390 px, on `/` and `/resume`, no skill item overflows, every image is exactly the 20 px slot,
  and the page has no horizontal scroll (desktop, mobile, Firefox, WebKit and WebKit-phone projects).
- Print: names only; logos, icons, logo links, ™ and credits hidden (`media-and-logos.spec.ts`).
- axe passes on every route in three engines. Images keep `alt=""`; the four logo links are keyboard-focusable,
  show the standard focus ring and are named after the skill; ™ is `aria-hidden` CSS content, so the text of
  every item is still exactly the skill name.
- Firefox note: the first run of the new fit test crashed the Firefox page. The crash reproduces on the
  unchanged baseline build: it is a Playwright/Firefox bug triggered by a second role query after
  `evaluateAll` on the same region. The test now measures in one evaluation, with the same assertions.

## 8. Automated results (2026-12-14, Windows)

| Command | Exit | Result |
| --- | --- | --- |
| `pnpm check` | 0 | Vitest 514 / 514 (491 before); Playwright 250 passed, 4 skipped (246 before), incl. the expected Windows prefetch failure |
| `pnpm test:e2e:browsers` | 0 | 456 passed, 13 skipped (450 before) |
| `pnpm audit` | 0 | No known vulnerabilities |
| `pnpm content:release-check` | 1 | Expected: 59 placeholders and 3 drafts, the same list line for line as REVAMP_05.1 |

New tests: schema and release-check rejections (icon missing or unsafe, skill in both maps, icon for an unknown
skill, non-https link, wrong symbol); SVG check with leading comments (accepted, and cannot hide a script or a
non-SVG file); scenarios for icon, link, symbol and the text-only fallback (no marker); owner content: every
skill has a visual, Overview equals résumé, required links and ™ present, icons only in `$textSecondary`,
Lucide license present; browser: visual kind, link and symbol per skill, print hiding, fit at 320 and 390 px.
No existing assertion was removed or loosened; the text-only test now removes both logos and icons.

## 9. Files

- **Content:** `content/data/skills.yaml` (logos, icons, credits and comments only).
- **Assets:** `public/images/technologies/{react,graphql,nodejs,jest,python,css,datadog}.svg` (new, unmodified),
  `public/images/technologies/icons/*.svg` (16, generated), `public/images/technologies/LICENSES.txt`.
- **Code:** `src/lib/content/schemas/professional.ts`, `src/lib/content/loadContent.ts`,
  `src/components/ui/TechnologyName/TechnologyName.{tsx,module.scss}`,
  `src/components/portfolio/TechStack/TechStack.tsx`, `src/components/portfolio/SkillGroups/SkillGroups.tsx`,
  `scripts/generate-technology-icon.ts` (new).
- **Tests:** `src/app/contentScenarios.test.tsx`, `src/lib/content/svgSafety.test.ts`,
  `tests/integration/{releaseCheck,resume}.test.ts`, `tests/e2e/media-and-logos.spec.ts`,
  `tests/fixtures/completedContent.ts`.
- **Docs:** `docs/design-v2/TECHNOLOGY_LOGOS.md`, `docs/OWNER_CONTENT_GUIDE.md`, `docs/COMPONENT_INVENTORY.md`,
  `docs/CONTENT_COMPLETION_CHECKLIST.md`, `docs/FINAL_CONTENT_WORKSHEET.md`, `docs/ACCEPTANCE_CRITERIA.md`,
  `docs/design-v2/REVAMP_BUILD_ORDER.md`, this report.

Unchanged: dependencies and lockfile, fonts, every other component and route, all other owner content.

## 10. Remaining limitations

- The four linked logos make React, GraphQL, Node.js and Jest small outbound links (four extra tab stops on the
  résumé, three on the Overview). This is what their owners' policies allow; the alternative is a neutral icon.
- PostgreSQL stays a neutral icon until its policy question is answered (section 4).
- Skill names carry no ® or ™; the credits do.
- Safari itself was not tested.
- The credits list under the résumé's skills is longer (16 notices).

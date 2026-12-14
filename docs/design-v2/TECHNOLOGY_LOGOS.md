# Technology logos: sources, licenses and brand rules

**Status (REVAMP_04, 2026-12-10):** ten official logo files are committed to `public/images/technologies/` and
configured in `content/data/skills.yaml` for the owner's existing skills. The rest of the skills stay text-only,
each for the reason recorded below. Brand pages were read on 2026-12-10.

This is a record of what was checked, not legal advice. Brand rules change; re-read them before adding or
keeping a logo.

## Licensing review (REVAMP_05)

Two separate questions apply to every logo, and both must be answered:

1. **Copyright in the artwork** (may the file be copied?): MIT (JavaScript, Storybook, FastAPI), CC BY 3.0
   (HTML5, Git), CC0 (Redux), or no artwork license, only brand-page permission (Next.js, TypeScript,
   Tailwind CSS, Buildkite).
2. **Trademark use** (may the logo name the technology on this site?): decided by each brand's rules below,
   whatever the artwork license. An open-source license never grants trademark rights.

Findings and changes:

- **MIT** asks that "the above copyright notice and this permission notice shall be included in all copies".
  The site serves the files publicly, so the full MIT texts for Storybook and FastAPI (and JavaScript, whose
  file also carries it) are now served beside them in `public/images/technologies/LICENSES.txt`. The credits
  name each copyright holder (Storybooks, 2017; Sebastián Ramírez, 2018; Christopher Williams and Manuel
  Strehl, 2011).
- **CC BY 3.0** requires credit, a link to the license and an indication of changes: the credits now give
  the license URL and "Unmodified" for HTML5 and Git, and `LICENSES.txt` repeats them.
- **CC0** (Redux) requires nothing; the credit is a courtesy.
- **Trademark statements:** Vercel's required Next.js statement is shown verbatim. TypeScript, Tailwind CSS
  and Buildkite require none; `LICENSES.txt` names their owners, and the general notice says no affiliation
  or endorsement is implied.
- **Next.js, Tailwind CSS, Buildkite:** kept. Their pages allow the use described (truthfully describing
  the technology; non-confusing references; the mark for small spaces) but do not mention portfolios. They
  remain owner judgement calls, each removable with one line in `skills.yaml`.
- An integration test (`tests/integration/resume.test.ts`) fails if a configured logo file is not named in
  `LICENSES.txt` or the credits stop pointing to it.

## How the feature works

- `content/data/skills.yaml` → optional `logos`, keyed by exact skill name, value = file name in
  `public/images/technologies/<name>.svg`; optional `logoCredits`, the notices those logos require.
- One loader function (`withLogo` in `src/lib/content/loadContent.ts`) gives a skill its logo for both the
  Overview's Core Skills (`getOverviewSkills`) and the résumé's Technical skills (`getSkillGroups`), and both
  render it with the shared `TechnologyName` component. A logo is configured once.
- `checkTechnologyLogo` fails the build, `pnpm content:validate` and the release check if a configured file is
  missing, larger than 32 KB, or not a static SVG: it rejects `<script>`, `<foreignObject>`, embedded or linked
  elements (`<image>`, `<a>`, `<iframe>`, …), `on…=` handlers, `href`/`src`/`url()` pointing anywhere but `#…`
  inside the same file, `@import`, `javascript:` and DOCTYPE/ENTITY declarations.
- REVAMP_04 fixed a bug in that check: `href="#id"` (a reference inside the file, as in the official Storybook
  icon) was rejected because the optional quote let the "not #" lookahead pass by backtracking. External
  references are still rejected (`src/lib/content/svgSafety.test.ts`).
- The logo is an ordinary local `<img alt="">` (decorative; the adjacent name is announced). No runtime request
  leaves the site; no dependency. The printed résumé hides logos and credits and prints the names.
- `logoCredits` render in small print under the résumé's Technical skills (`#technology-logo-credits`); the
  footer links there on every page while the list is not empty.

## Logos in use

All files are unmodified downloads from the source shown (no recoloring, cropping or optimization).

| Skill (as in skills.yaml) | File              | Source (official)                                                                                                  | SHA-256              | License / terms relied on                                                                                                | Notice in `logoCredits`                 |
| ------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| JavaScript (ES6+)         | `javascript.svg`  | `github.com/voodootikigod/logo.js` `js.svg` (the community JS logo; MIT notice inside the file)                    | `a70a3d8d36ea6b0e…`  | MIT ("so you can print it on anything")                                                                                  | Yes (authors, MIT)                      |
| TypeScript                | `typescript.svg`  | `typescriptlang.org/branding` → `typescript-design-assets.zip` → `ts-logo-128.svg` (the blue primary mark)         | `25e995fa85ae9ff6…`  | Branding page: don't modify the shape, don't use as your product's logo, don't imply endorsement. No notice required     | General trademark line                  |
| HTML5                     | `html5.svg`       | `w3.org/html/logo/downloads/HTML5_Badge.svg`                                                                       | `c62bf88b08aabe3f…`  | CC BY 3.0 ("free to use and reimagine")                                                                                  | Yes (W3C, CC BY 3.0)                    |
| Next.js                   | `nextjs.svg`      | `vercel.com/geist/brands/assets/nextjs-symbol-white.svg` (official variant for dark backgrounds)                   | `5ec348b0b7c69b5a…`  | Vercel marks may be used "to truthfully describe" its technologies; do not modify; choose the variant for the background | **Required** Vercel statement, verbatim |
| Redux                     | `redux.svg`       | `github.com/reduxjs/redux` `logo/logo.svg` ("the only official Redux logo")                                        | `c8a53d63fea3dfeef…` | CC0 (`LICENSE-logo.md`); "use the originals"                                                                             | Yes (designer, CC0; courtesy)           |
| Tailwind CSS              | `tailwindcss.svg` | `tailwindcss.com/brand` → mark SVG                                                                                 | `7c29d9706e21cb4d…`  | Brand page: may not imply official connection or endorsement. No notice required                                         | General trademark line                  |
| Storybook                 | `storybook.svg`   | `github.com/storybookjs/brand` `icon/icon-storybook-default.svg`                                                   | `af4c15e6af99322f…`  | Repository MIT; README: "Feel free to use and customize these assets for … websites"                                     | Yes (MIT)                               |
| FastAPI                   | `fastapi.svg`     | `github.com/fastapi/fastapi` `docs/en/docs/img/icon-white.svg` (the project's white icon, for dark backgrounds)    | `4df893703e4f165e…`  | Repository MIT; no logo rules found                                                                                      | Yes (author, MIT)                       |
| Git                       | `git.svg`         | `git-scm.com/images/logos/downloads/Git-Icon-1788C.svg`                                                            | `1080a5430edb6278…`  | CC BY 3.0, "Git Logo by Jason Long"                                                                                      | Yes (Jason Long, CC BY 3.0)             |
| Buildkite                 | `buildkite.svg`   | `buildkite.com/brand-assets` → mark SVG (the page's mark "for any context … if you need to work in a small space") | `d3e31ab1ee183c5f…`  | Brand page: trademarks, "please don't alter them"; the mark is offered for small spaces                                  | General trademark line                  |

Full checksums: `sha256sum public/images/technologies/*.svg`.

**Owner judgement calls.** Next.js ("truthfully describe"), Tailwind CSS ("articles and video tutorials", no
implied affiliation) and Buildkite (use "only in the ways we've covered") do not name portfolios explicitly; the
use here is a factual skill list with the required or customary notices, which reads as within their terms. If
you prefer the strictest reading, delete those lines from `logos` and the skill shows as text.

## Skills kept text-only, and why

| Skill                                                                               | Reason                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React                                                                               | Meta's trademark policy allows the name, "but not the stylized wording or the logo", without written permission                                                                                                |
| Python                                                                              | The PSF allows the unaltered logo but requires the ™ symbol always with it (not legible at 20 px without changing the displayed name) and suggests a "used … with permission" statement that would not be true |
| Node.js, Jest                                                                       | OpenJS Foundation trademark policy: "Do not use a logo of the OpenJS Foundation on … websites … to promote your … services without written permission"                                                         |
| GraphQL                                                                             | LF Projects trademark policy has the same rule for logos on websites; the GraphQL brand page pre-approves factual references but does not say that covers the logo                                             |
| PostgreSQL                                                                          | Trademark policy: the marks "should not be presented with other trademarks or logos" — a skills grid is exactly that                                                                                           |
| Docker                                                                              | Logos "may be taken only from Docker's product sheet … following authorization"                                                                                                                                |
| AWS (S3, EC2, Lambda)                                                               | AWS trademark guidelines: fair use "should be in plain text only (no logos)"                                                                                                                                   |
| GitHub Actions                                                                      | GitHub requires prior written permission outside its listed uses; there is no official GitHub Actions logo for this use                                                                                        |
| Postman                                                                             | Logo use goes through an approval request                                                                                                                                                                      |
| Amplitude                                                                           | "Check with Amplitude before using our logo on websites"                                                                                                                                                       |
| Cypress, Datadog                                                                    | Press kits only, with no terms that permit third-party use; Datadog's page has strict modification rules and no usage grant                                                                                    |
| CSS                                                                                 | The official CSS logo is CC0, but its guidelines set a 40 px minimum height for digital use (only favicons and IDE file icons excepted)                                                                        |
| Ruby on Rails                                                                       | Referential use is allowed, but the logo is a wordmark with no official small mark and no official SVG on the trademark page; unreadable at 20 px                                                              |
| React Testing Library                                                               | No logo license or usage statement found; no official SVG                                                                                                                                                      |
| SQL, LLM APIs, REST APIs, OAuth 2.0, Infrastructure as Code (IaC), Web Vitals, WCAG | Concepts or standards without a single brand logo for this use (OAuth's community logo and W3C's logo were not pursued)                                                                                        |

## Before adding or keeping a logo

1. Re-read the brand's page; use its official asset.
2. Add the file and the `logos` entry (`docs/OWNER_CONTENT_GUIDE.md`, "Technology logos").
3. Add any required attribution or trademark notice to `logoCredits`.
4. Record the source URL, date, license and SHA-256 here.

# Technology logos and icons: sources, licenses and brand rules

**Status (FINAL_REFINEMENT_01, 2026-12-14):** every one of the 33 skills in `content/data/skills.yaml` has a visual
beside its name: **17 official logos** and **16 neutral concept icons**, configured once and shared by the Overview's
Core Skills and the résumé. All 6 Core Skills have a logo. Brand pages and policies were re-read on 2026-12-14.

This is a record of what was checked, not legal advice. Brand rules change; re-read them before adding or
keeping a logo.

## How the decision was made (FINAL_REFINEMENT_01)

The REVAMP_04 review kept 23 skills text-only, several because a policy did not mention portfolios. This review
re-read each owner's actual terms and asked two separate questions for every logo:

1. **Copyright in the artwork** (may the file be copied?): an open-source or Creative Commons license on the
   file, or the owner's own published permission.
2. **Trademark use** (may the logo identify the technology on this site?): the owner's trademark policy. A
   copyright license never grants trademark rights. Nominative (identifying) use of a _name_ is generally
   allowed, but many owners set stricter rules for their _logos_, and those rules were followed.

The use here: a 20 px, unmodified logo beside the skill's name in a factual skills list, with trademark notices,
no implied sponsorship, endorsement or certification. Where a policy explicitly allowed that use (or a use it
can be made to fit, such as a link), the logo is shown. Where a policy required permission, restricted logos to
plain text, or was genuinely ambiguous, the skill gets a neutral icon and the reason is recorded below.

**Icon collections.** Simple Icons (CC0), SVG Logos (CC0), Devicon (MIT) and Skill Icons (MIT) license their
drawings only. Simple Icons and SVG Logos say explicitly that no trademark rights are licensed ("We ask that our
users seek the correct permissions"); Devicon says usage "should be done according to the company/brand/service's
brand policy". Skill Icons and SVG Logos also redraw or optimize the logos, which several brands forbid. So
every logo here comes from its owner's own files, and a collection was never used to get around a brand rule.

**Two new options came from the policies themselves:**

- **Logo as a link.** The LF Projects trademark policy (React®, GraphQL™) and the OpenJS Foundation trademark
  policy (Node.js®, Jest) forbid their logos on "websites … to promote your events, products or services" without
  written permission, and a portfolio is arguably such a site. Both policies also say: "You are also allowed to
  use a trademark or logo … as a link to the home page of the applicable project", using official versions. So
  these four logos link to react.dev, graphql.org, nodejs.org and jestjs.io (`link` in `skills.yaml`).
- **Required symbol.** The PSF policy allows the unaltered Python logo to refer to Python without approval, but
  the logo "should be accompanied by a symbol for unregistered trademarks: "(TM)" or a small TM "™" … and must
  always be included with the logo". The ™ is drawn beside the logo (`symbol` in `skills.yaml`).

## How the feature works

- `content/data/skills.yaml`:
  - `logos`: keyed by exact skill name. The value is a file name in `public/images/technologies/<name>.svg`, or
    `{ file, link?, symbol? }` when the owner requires a link or a symbol.
  - `icons`: keyed by exact skill name. The value is a file name in `public/images/technologies/icons/<name>.svg`.
  - `logoCredits`: the attribution and trademark notices, shown under the résumé's Technical skills
    (`#technology-logo-credits`) and linked from every footer.
- The schema rejects a skill in both maps, an unknown or placeholder skill, a non-https link and any symbol other
  than ™ or ®, each with a message that says what to fix.
- One loader function (`withLogo` in `src/lib/content/loadContent.ts`) resolves a skill's visual for both the
  Overview (`getOverviewSkills`) and the résumé (`getSkillGroups`); both render the shared `TechnologyName`.
- `checkTechnologyLogo` fails the build, `pnpm content:validate` and the release check if a configured file (logo
  or icon) is missing, larger than 32 KB, or not a static SVG: it rejects `<script>`, `<foreignObject>`, embedded
  or linked elements, `on…=` handlers, references outside the file, `@import`, `javascript:` and DOCTYPE/ENTITY.
  FINAL_REFINEMENT_01 allows comments before `<svg>` (the Python and Datadog files start with an editor comment),
  so official files stay unmodified; a comment cannot hide anything the other checks look for.
- Every visual is a local `<img alt="">` in a 20 px slot (`object-fit: contain`, so aspect ratios are kept). The
  name beside it is what is announced; a linked logo's link is named after the skill. No runtime request leaves
  the site and no dependency was added. The printed résumé hides logos, icons, symbols and credits.
- A skill with neither a logo nor an icon shows its name alone, with an empty slot keeping names aligned (the
  REVAMP_04 dot was removed). No current skill uses this fallback; a test fails if one does.
- Neutral icons are generated by `scripts/generate-technology-icon.ts` from `lucide-react` (already a dependency)
  in the `$textSecondary` token color. A test fails if an icon uses any other color.

## Logos in use (17)

All files are unmodified downloads from the source shown (no recoloring, cropping or optimization). Full
checksums: `sha256sum public/images/technologies/*.svg`.

| Skill             | File              | Source (official)                                                                                                         | SHA-256             | Copyright / license                              | Trademark terms relied on                                                                                                                    | Notice in `logoCredits`                 |
| ----------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| JavaScript (ES6+) | `javascript.svg`  | `github.com/voodootikigod/logo.js` `js.svg`                                                                               | `a70a3d8d36ea6b0e…` | MIT                                              | Community logo, no trademark owner                                                                                                           | Yes (authors, MIT)                      |
| TypeScript        | `typescript.svg`  | `typescriptlang.org/branding` → `ts-logo-128.svg`                                                                         | `25e995fa85ae9ff6…` | Branding page permission                         | Don't modify, don't use as your product's logo, don't imply endorsement                                                                      | General trademark line                  |
| Python            | `python.svg`      | `python.org/community/logos/` → "SVG format of only "two snakes"" (`python-logo-only.svg`)                                | `baec8662a1461c2c…` | No artwork license; PSF policy permission        | PSF: unaltered logos may refer to Python "without our prior approval"; logo must carry ™ (**`symbol: "™"`**)                                 | Yes (PSF FAQ notice)                    |
| HTML5             | `html5.svg`       | `w3.org/html/logo/downloads/HTML5_Badge.svg`                                                                              | `c62bf88b08aabe3f…` | CC BY 3.0                                        | "free to use and reimagine"                                                                                                                  | Yes (W3C, CC BY 3.0)                    |
| CSS               | `css.svg`         | `github.com/CSS-Next/logo.css` `css.small.svg`                                                                            | `5ad5a4d5e84a867c…` | CC0 1.0                                          | No trademark claim. Guidelines (non-binding) suggest 40 px minimum but exempt "favicons or icons", which a 20 px skill icon is               | Yes (CC0; courtesy)                     |
| React             | `react.svg`       | `github.com/reactjs/react.dev` `public/images/brand/logo_dark.svg` (served at react.dev, the dark-background variant)     | `e5278257e728c952…` | react.dev content: CC BY 4.0                     | LF Projects policy: logo allowed "as a link to the home page of the applicable project" (**`link: https://react.dev`**)                      | Yes (CC BY 4.0, React®)                 |
| Next.js           | `nextjs.svg`      | `vercel.com/geist/brands/assets/nextjs-symbol-white.svg`                                                                  | `5ec348b0b7c69b5a…` | Brand page permission                            | "truthfully describe" Vercel technologies; do not modify                                                                                     | **Required** Vercel statement, verbatim |
| Redux             | `redux.svg`       | `github.com/reduxjs/redux` `logo/logo.svg`                                                                                | `c8a53d63fea3dfee…` | CC0                                              | "use the originals"                                                                                                                          | Yes (CC0; courtesy)                     |
| Tailwind CSS      | `tailwindcss.svg` | `tailwindcss.com/brand` → mark SVG                                                                                        | `7c29d9706e21cb4d…` | Brand page permission                            | May not imply official connection or endorsement                                                                                             | General trademark line                  |
| GraphQL           | `graphql.svg`     | `github.com/graphql/graphql.github.io` `public/img/brand/logos/logo.svg` (the file graphql.org/brand offers, Rhodamine)   | `1b59be790b1a045f…` | MIT (GraphQL Contributors)                       | LF Projects policy, as React (**`link: https://graphql.org`**); brand page: Rhodamine "on any color background", don't redraw or add effects | Yes (MIT, GraphQL™)                     |
| Storybook         | `storybook.svg`   | `github.com/storybookjs/brand` `icon/icon-storybook-default.svg`                                                          | `af4c15e6af99322f…` | MIT                                              | README: "Feel free to use … for … websites"                                                                                                  | Yes (MIT)                               |
| Node.js           | `nodejs.svg`      | `github.com/openjs-foundation/artwork` `projects/nodejs/nodejs-js-icon-green.svg` (identical to nodejs.org `jsIconGreen`) | `3c88b1a2261132b1…` | No artwork license; OpenJS policy                | OpenJS policy: logo allowed as a link to the project home page, official versions only (**`link: https://nodejs.org`**). Node.js® registered | Yes (Node.js®)                          |
| FastAPI           | `fastapi.svg`     | `github.com/fastapi/fastapi` `docs/en/docs/img/icon-white.svg`                                                            | `4df893703e4f165e…` | MIT                                              | No logo rules found                                                                                                                          | Yes (MIT)                               |
| Buildkite         | `buildkite.svg`   | `buildkite.com/brand-assets` → mark SVG                                                                                   | `d3e31ab1ee183c5f…` | Brand page permission                            | "please don't alter them"; the mark is for small spaces                                                                                      | General trademark line                  |
| Git               | `git.svg`         | `git-scm.com/images/logos/downloads/Git-Icon-1788C.svg`                                                                   | `1080a5430edb6278…` | CC BY 3.0 (Jason Long)                           | —                                                                                                                                            | Yes (CC BY 3.0)                         |
| Jest              | `jest.svg`        | `github.com/jestjs/jest` `website/static/img/jest-outline.svg` (official outline variant; `jest.svg` is mostly padding)   | `9cf7805a76a5240a…` | MIT (Meta Platforms, Inc. and Jest contributors) | OpenJS project: as Node.js (**`link: https://jestjs.io`**)                                                                                   | Yes (MIT, OpenJS)                       |
| Datadog           | `datadog.svg`     | `datadoghq.com/about/resources/` → `Logo_Assets.zip` → `Icon/SVG/dd_icon_white.svg`                                       | `846d2ee9685255f0…` | Published brand asset, no license text           | Press page publishes the files with rules only: "Bits should always be white", don't invert, box, outline or distort. No permission clause   | Yes (trademark line)                    |

**Owner judgement calls.** Next.js, Tailwind CSS, Buildkite and Datadog publish their logos with rules for
using them but do not mention portfolios; the use here follows those rules, so it reads as within their terms.
The linked logos (React, GraphQL, Node.js, Jest) rely on the link clause above. If you prefer the strictest
reading for any of them, move the skill from `logos` to `icons` (`docs/OWNER_CONTENT_GUIDE.md`).

## Neutral icons (16)

Lucide icons (`lucide-react` 1.74.0, ISC; `database` derives from Feather, MIT), drawn in `$textSecondary`
(#b8c4d0). They are generic symbols, not imitations of a logo, and the credits say so.

| Skill                        | Icon                 | Why not the technology's logo                                                                                                                                                                         |
| ---------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SQL                          | `database-search`    | A language standard (ISO/IEC 9075) with no logo                                                                                                                                                       |
| Ruby on Rails                | `train-track`        | Use is allowed ("refer to Ruby on Rails"), but the only official file (`rails/website` `assets/images/logo.svg`) is a 90 × 32 wordmark: unreadable at 20 px, and there is no official small mark      |
| LLM APIs                     | `brain-circuit`      | A category, not a product                                                                                                                                                                             |
| REST APIs                    | `network`            | An architectural style, no logo                                                                                                                                                                       |
| PostgreSQL                   | `database`           | **Unresolved:** policy says the marks "should not be presented with other trademarks or logos", which a skills grid literally does; the policy does not say whether it means combined marks only      |
| OAuth 2.0                    | `key-round`          | The community logo (by Chris Messina) has no stated license or usage terms and no official SVG (only a PNG on oauth.net)                                                                              |
| AWS (S3, EC2, Lambda)        | `cloud`              | AWS trademark guidelines: fair use "should be in plain text only (no logos)"; Architecture Icons are for "architecture diagrams" and similar materials                                                |
| Docker                       | `container`          | Logos "may be taken only from Docker's product sheet … following authorization from us"; minimum 24 px; Moby Dock copyright use "prohibited without prior approval"                                   |
| Infrastructure as Code (IaC) | `layers`             | A practice, no logo                                                                                                                                                                                   |
| GitHub Actions               | `workflow`           | GitHub: "Do not use GitHub trademarks, logos, or artwork without GitHub's prior written permission" outside its listed uses (linking to GitHub, showing integration); there is no GitHub Actions logo |
| React Testing Library        | `test-tube-diagonal` | MIT repositories, but the goat and octopus are emoji-style raster artwork whose origin is not stated, so the MIT license cannot be confirmed to cover them; no SVG                                    |
| Cypress                      | `monitor-check`      | Terms of use: "Cypress trademarks may only be used publicly with permission from Cypress"                                                                                                             |
| Postman                      | `send`               | "For logo usage, please review the approval process and submit a request"                                                                                                                             |
| Amplitude                    | `chart-line`         | Press kit: "Check with Amplitude before using our logo on websites"                                                                                                                                   |
| Web Vitals                   | `gauge`              | A Google initiative with no logo offered for third-party use                                                                                                                                          |
| WCAG                         | `accessibility`      | A W3C standard; the W3C logo and WCAG conformance badges claim conformance, which would mislead here                                                                                                  |

## Before adding or keeping a logo

1. Re-read the brand's page and trademark policy; use its official asset, its dark-background variant if any.
2. Add the file and the `logos` entry, with `link` or `symbol` if the owner requires one
   (`docs/OWNER_CONTENT_GUIDE.md`, "Technology logos and icons").
3. Add any required attribution or trademark notice to `logoCredits`, and the license text to `LICENSES.txt`.
4. Record the source URL, date, license, terms and SHA-256 here.

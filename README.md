# Engineering Portfolio

A statically generated software engineering portfolio built with Next.js (App Router), React,
strict TypeScript, SCSS Modules and YAML content validated with Zod.

> **Status:** the V2 design and engineering QA are complete (REVAMP_05). Every page exists; some professional
> content is still marked as placeholders awaiting the owner, so the release check fails until it is finished
> (see [`docs/CONTENT_COMPLETION_CHECKLIST.md`](docs/CONTENT_COMPLETION_CHECKLIST.md)). Not deployed: see
> [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). During development, open `/preview` to see every shared component.

## Quick start

Requires [pnpm](https://pnpm.io) 12 or newer. pnpm downloads the project's pinned Node.js version (24.22.3)
by itself, so your global Node version does not matter.

```sh
pnpm install
pnpm dev                 # http://localhost:3000
```

## Commands

| Command                             | What it does                                                                              |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| `pnpm dev`                          | Development server                                                                        |
| `pnpm build`                        | Production build and static export to `out/`                                              |
| `pnpm content:validate`             | Validate all YAML content (placeholders allowed)                                          |
| `pnpm content:release-check`        | Fail if any placeholder content remains (run before public release)                       |
| `pnpm format` / `pnpm format:check` | Prettier write / check                                                                    |
| `pnpm lint`                         | ESLint                                                                                    |
| `pnpm lint:styles`                  | Stylelint                                                                                 |
| `pnpm typecheck`                    | TypeScript                                                                                |
| `pnpm test`                         | Unit, integration and component tests (Vitest)                                            |
| `pnpm test:e2e`                     | Browser smoke and accessibility tests against `out/` (Playwright, run `pnpm build` first) |
| `pnpm test:e2e:browsers`            | The same tests in Firefox, WebKit and a WebKit phone (not part of `pnpm check`)           |
| `pnpm check`                        | Everything above except the release check, in CI order                                    |

The first time you run browser tests, install Chromium with `pnpm exec playwright install chromium`
(and `firefox webkit` for `pnpm test:e2e:browsers`).

## Where things are

| To change…                                     | Edit                                         |
| ---------------------------------------------- | -------------------------------------------- |
| Your name, title, introduction or availability | `content/data/profile.yaml`                  |
| Site title and description                     | `content/copy/common.yaml`                   |
| Colors, spacing, typography and other tokens   | `src/styles/_vars.scss`                      |
| A page                                         | `src/app/**/page.tsx` and its `.module.scss` |

## Documentation

- [docs/OWNER_CONTENT_GUIDE.md](docs/OWNER_CONTENT_GUIDE.md) and [docs/CONTENT_COMPLETION_CHECKLIST.md](docs/CONTENT_COMPLETION_CHECKLIST.md): adding your own content
- [CONTRIBUTING.md](CONTRIBUTING.md): how to work in this repository
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how it fits together
- [docs/ENGINEERING_STANDARDS.md](docs/ENGINEERING_STANDARDS.md): rules and how each is enforced
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md): tokens and visual rules
- [docs/PRODUCT_REQUIREMENTS.md](docs/PRODUCT_REQUIREMENTS.md): what is being built and why
- [docs/BUILD_ORDER.md](docs/BUILD_ORDER.md) and [docs/ACCEPTANCE_CRITERIA.md](docs/ACCEPTANCE_CRITERIA.md): phases and gates
- [docs/CLAIMS_LEDGER.md](docs/CLAIMS_LEDGER.md): placeholder, reported and verified content
- [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md): versions and why they were selected
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): building, hosting, security headers and post-deployment checks
- [docs/COMPONENT_INVENTORY.md](docs/COMPONENT_INVENTORY.md), [docs/POST_MVP_ROADMAP.md](docs/POST_MVP_ROADMAP.md), [docs/adr/](docs/adr/)

# Product requirements

This is the condensed, authoritative product specification. It replaces all earlier technology
selections and build prompts.

## Objective

Build a premium, original software engineering portfolio for technical recruiters, engineering
hiring managers, senior engineers, engineering directors and startup founders. The primary target
roles are **Software Engineer II** and full-stack software engineering positions.

The site must show engineering evidence (architecture, trade-offs, testing, verified outcomes)
rather than technology logos and generic descriptions. The source code is part of that evidence:
it must be simple enough for a junior engineer to navigate and extend.

## Usability targets

These are design targets, not measured results.

| Time   | Visitor        | Must be able to find                                                                          |
| ------ | -------------- | --------------------------------------------------------------------------------------------- |
| 10 s   | Anyone         | Identity, specialization, value proposition, availability                                     |
| 30 s   | Recruiter      | Experience, qualifications, skills, featured projects, résumé, contact                        |
| 5 min  | Hiring manager | Architecture, challenges, decisions, trade-offs, testing, verified outcomes                   |
| 15 min | Engineer       | Case studies, documentation, recordings, diagrams, articles, test evidence, known limitations |

Advanced visual or interactive features must never interfere with ordinary navigation.

## Visual direction

**V2 (approved by the owner for REVAMP_02, 2026-12-02)** replaces the original emerald direction. It is a dark
navy product interface with restrained cyan for actions and identity, a little violet for supporting emphasis,
an open hero, an integrated metrics grid and a clear hierarchy of cards, art-directed rather than templated.
`docs/references/v2/desktop/overview.png` is the authoritative reference; the other images in
`docs/references/v2/` are approved directions (see that folder's README). The V1 images in
`docs/references/desktop/`, `mobile/` and `supplementary/` are kept as history only. See `DESIGN_SYSTEM.md`
for the design rules and `docs/design-v2/` for the revamp plan.

Approved screens must not be redesigned without explicit authorization.

## MVP screens

Each screen has a shareable URL and supports desktop, tablet and mobile layouts.

| #   | Screen                 | Planned route      | Phase |
| --- | ---------------------- | ------------------ | ----- |
| 1   | Overview homepage      | `/`                | 03    |
| 2   | Case studies catalog   | `/projects`        | 04    |
| 3   | Case study             | `/projects/[slug]` | 04    |
| 4   | Demonstrations catalog | `/demos`           | 05    |
| 5   | Demonstration          | `/demos/[slug]`    | 05    |
| 6   | Writing catalog        | `/writing`         | 06    |
| 7   | Article                | `/writing/[slug]`  | 06    |
| 8   | Experience and résumé  | `/resume`          | 07    |
| 9   | Contact                | `/contact`         | 07    |
| 10  | Custom 404             | `not-found.tsx`    | 08    |

**Primary navigation:** Overview, Case Studies, Demos, Writing, Résumé. Contact is reachable from
the header, the footer and calls to action.

### Homepage

Professional identity, profile photograph, introduction, availability, engineering philosophy,
featured project, project metrics, technology stack, professional experience, additional projects,
résumé access and contact links.

### Case study

Introduction, problem statement, project status, technology selection, recorded demonstration,
architecture diagram, implementation approach, technical challenges, engineering trade-offs, testing
strategy, verified results, known limitations, source code link (when available) and related articles.

### Demonstrations

Recorded MP4, WebM or GIF media with poster images and native controls. No live demos in the MVP.
A recording is never presented as an interactive application ([ADR 0005](adr/0005-recorded-demonstrations.md)).

### Writing

Article catalog, article pages, code examples, metadata, related projects, topic categories and
readable long-form typography.

### Résumé

Experience timeline, skills, education, certifications, project highlights, a direct résumé download
and a print-friendly layout.

## Content policy

All professional information starts as clearly marked placeholders (see `CLAIMS_LEDGER.md`).
Do not invent employers, degrees, certifications, years of experience or accomplishments. Never
present a generated portrait as the owner's photograph, a generated screenshot as a real product
screenshot, or a recording that does not exist as available media.

## Out of scope for the MVP

See `POST_MVP_ROADMAP.md`. Backends, databases, authentication, CMSs, analytics, AI services,
WebAssembly and 3D are excluded.

## Non-functional requirements

- **Accessibility:** WCAG 2.2 AA target. Automated checks support manual review but do not replace it.
- **Performance:** a Lighthouse mobile performance score of at least 95 on informational pages, under a
  documented configuration, plus good Core Web Vitals. These are targets to measure, not assumed results.
- **Responsive design:** tested at 320, 375, 390, 640, 768, 1024, 1280, 1440 and 1920 px with no horizontal page overflow.
- **Security and privacy:** no secrets, no tracking without approval, synthetic credentials in demos.

# Content completion and release checklist

Use this checklist with the [owner content guide](OWNER_CONTENT_GUIDE.md), which explains every format,
rule and example. You complete it by editing YAML and Markdown in `content/` and adding files to
`public/`; no React component needs to change.

**Current state (REVAMP_05, 2026-12-10):** `pnpm content:release-check` reports **59 placeholders and 3
draft articles**, listed field by field below. Your profile, contact links, experience, skills,
qualifications and metrics have no placeholders left. The check exits with code 1 until everything in
Priority 1 is done; that is expected and correct. Field numbers start at 0 and line numbers move as you
edit, so run the release check for the live list.

Tick an item when it is complete **or safely removed** (see
[What you can remove](OWNER_CONTENT_GUIDE.md#what-you-can-remove)).

## Before you start

- [ ] Copy `content/` and `public/` to a safe place outside the project. Git restores only what is
      committed, and a local commit is not a backup.
- [ ] Choose a [focused or full launch](OWNER_CONTENT_GUIDE.md#choose-a-launch-plan). A focused launch
      can remove the two unfinished projects and the articles you do not want to publish yet.
- [ ] Read [Automated tests and your content](OWNER_CONTENT_GUIDE.md#automated-tests-and-your-content).

## Priority 1 — Release blockers (the release check fails until these are done)

### Projects and claim verification: `content/data/projects.yaml` (12)

ScriptBoard is `projects[0]` (`slug: clipboard-security-sanitizer`).

- [ ] `projects[0].architecture.caption`, and the `name` and `description` of
      `projects[0].architecture.stages[0]` to `stages[3]` (9 values). Describe the real data flow, or
      delete the whole `architecture` block. Guide: [7. Featured project information](OWNER_CONTENT_GUIDE.md#7-featured-project-information).
- [ ] `projects[0].claimStatus`, `projects[1].claimStatus`, `projects[2].claimStatus` (3): `reported`
      or `verified` once every statement about the project is true. Guide:
      [Claim status](OWNER_CONTENT_GUIDE.md#claim-status).

### ScriptBoard case study: `content/case-studies/clipboard-security-sanitizer.md` (9)

- [ ] The nine "To be written" sections: Product overview, Application interface, Smart Paste, Smart
      Favorites & Command History, Security Sanitizer, Technical architecture, Engineering challenges,
      Testing and performance, Technical decisions and limitations. Write only what ScriptBoard does
      today. **Smart Paste and Smart Favorites were not found in the ScriptBoard source that was
      inspected**: describe them only once they exist, as planned work, or delete those sections.
      Guide: [9. Featured project case study](OWNER_CONTENT_GUIDE.md#9-featured-project-case-study).

### Other case studies (9)

- [ ] `content/case-studies/ai-resume-workspace.md`: 5 sections (lines 9–25).
- [ ] `content/case-studies/response-lab.md`: 4 sections (lines 10–22).
- [ ] Or remove either project (record, Markdown file, demonstration and Overview entry). Guide:
      [Remove an unfinished project](OWNER_CONTENT_GUIDE.md#remove-an-unfinished-project).

### Demonstrations: `content/data/demos.yaml` (6)

- [ ] `demos[0].summary` and `demos[0].walkthrough[0]` to `[2]` (ScriptBoard sanitizer walkthrough).
- [ ] `demos[1].summary` (AI Resume Workspace), `demos[2].summary` (ResponseLab).
- [ ] Records may stay `availability: planned`: no recording is needed to release.

### Articles: `content/data/articles.yaml` and `content/articles/` (23 + 3 drafts)

- [ ] `articles[0].summary`, `articles[1].summary`, `articles[2].summary` (3).
- [ ] `content/articles/utf8-boundary-failures.md`: 6 sections (lines 10–30).
- [ ] `content/articles/security-critical-sanitizer-testing.md`: 8 sections (lines 9–37).
- [ ] `content/articles/golden-regression-testing.md`: 6 sections (lines 9–29).
- [ ] For each of the three articles, publish it (`status: published` plus `publishedOn`) or remove
      it. At least one published article is required. Guide:
      [Publish an article](OWNER_CONTENT_GUIDE.md#publish-an-article).

## Priority 2 — Truth review (the release check cannot judge these)

- [ ] **Profile:** `content/data/profile.yaml` name, title, headline, introduction and availability
      are current.
- [ ] **Portrait:** `/images/portrait.webp` is an illustrated avatar. The guide asks for a real
      photograph and never a generated image. Confirm it is your own approved image, or replace it.
      Guide: [Portrait](OWNER_CONTENT_GUIDE.md#portrait).
- [ ] **Engineering metrics:** all four in `content/data/metrics.yaml` are `claimStatus: reported`.
      Each must be a number you can stand behind; mark `verified` only after checking evidence.
      Record each in [CLAIMS_LEDGER.md](CLAIMS_LEDGER.md).
- [ ] **Experience and skills:** `content/data/experience.yaml` and `skills.yaml` are accurate and
      interview-ready.
- [ ] **Engineering practices (REVAMP_07):** every practice, description and tag in
      `content/data/engineering-practices.yaml` is true and something you can discuss; descriptions match
      `experience.yaml`. Work through "Professional claims requiring owner confirmation" in
      [reviews/REVAMP_07_REPORT.md](reviews/REVAMP_07_REPORT.md). The Highlights titles and
      summary (REVAMP_07.1) and the proposals in [reviews/REVAMP_07_1_REPORT.md](reviews/REVAMP_07_1_REPORT.md)
      also need your approval.
- [ ] **Contact:** each link in `content/data/socials.yaml` (GitHub, LinkedIn, email) opens the right
      destination while signed out.
- [ ] **ScriptBoard feature previews** (`projects[0].showcase`): only App UI and Sanitizer are
      `confirmed`. Keep Smart Paste and Favorites `unconfirmed` until they exist in ScriptBoard.
- [ ] **Technology logos:** read the judgement calls in
      [TECHNOLOGY_LOGOS.md](design-v2/TECHNOLOGY_LOGOS.md) (Next.js, Tailwind CSS, Buildkite, Datadog,
      and the linked React, GraphQL, Node.js and Jest logos) and keep each `logos` entry or move it to
      `icons`.

## Priority 3 — Recommended before release (not blocking)

- [ ] **ScriptBoard screenshots:** add real images for the confirmed App UI and Sanitizer previews
      (`showcase[].image`). Until then the site shows an honest "Screenshot to be added" frame. Guide:
      [Screenshots](OWNER_CONTENT_GUIDE.md#screenshots).
- [ ] **Résumé PDF:** `profile.yaml` has no `resumeFile`, so the résumé page says a PDF is not
      available. Guide: [Résumé PDF](OWNER_CONTENT_GUIDE.md#résumé-pdf).
- [ ] **Recordings:** all three demonstrations are planned. A real recording (with synthetic data)
      makes the ScriptBoard case much stronger. Guide: [Video](OWNER_CONTENT_GUIDE.md#video),
      [Recordings](OWNER_CONTENT_GUIDE.md#recordings).

## Priority 4 — Deployment (separate approval)

- [ ] Choose a host and domain, then follow [DEPLOYMENT.md](DEPLOYMENT.md): build on Linux, apply the
      security headers, and run the post-deployment smoke test.

## Optional assets and enhancements

These do not block release. If you add one, complete its checks.

- [ ] **Résumé PDF:** `resumeFile` is set. The PDF opens, matches the résumé page and contains no
      private details.
- [ ] **Recordings:** each one is real, uses synthetic data and has the correct `duration`,
      `recordedOn` (if used) and `hasAudio` values.
- [ ] **Captions:** videos with meaningful audio have synchronized captions. Silent videos have
      captions or a transcript.
- [ ] **Posters:** each one is a real 16:9 frame from its recording.
- [ ] **GIFs:** each one has a matching still image, useful `alt` text and its real size.
- [ ] **Job details:** `location`, `employmentType` and `technologies` are accurate.
- [ ] **Qualifications:** details are accurate, and each `credentialUrl` opens the right page.
- [ ] **Project links:** each `repositoryUrl` and `evidenceUrl` opens the right page.

## Public files and privacy

- [ ] `public/` contains only files you want anyone to be able to download.
- [ ] Nothing in `public/` is unused, including old résumés, drafts, source files and backups.
- [ ] Photos, PDFs and recordings contain no hidden personal details.
- [ ] Recordings and code show no real credentials, customer data or private code.
- [ ] No `evidenceNote`, comment or `CLAIMS_LEDGER.md` entry contains secrets or confidential details.
      They are stored in the repository.

## Engineering evidence

Use [Before you confirm a claim](OWNER_CONTENT_GUIDE.md#before-you-confirm-a-claim) for the full steps.

- [ ] Test counts match a current test run. Property-test cases are counted separately.
- [ ] Coverage figures name what was measured.
- [ ] Benchmarks can be repeated, and their conditions and statistic are recorded.
- [ ] Every technical claim, including those in Markdown, matches the current project.
- [ ] Every project status matches what works today.
- [ ] You have personally checked each `verified` claim against its evidence. A link alone is not
      proof. Anything else is `reported` or removed.
- [ ] Public evidence opens while signed out and supports the exact claim.
- [ ] Every published claim is recorded in [CLAIMS_LEDGER.md](CLAIMS_LEDGER.md).

## Final professional accuracy review

Read the whole site as a hiring manager would.

- [ ] Your name and title are correct everywhere, including browser tabs.
- [ ] Employers, titles, dates and achievements are accurate and safe to share.
- [ ] `totalExperience`, if used, agrees with your dates.
- [ ] You can discuss every listed skill and engineering practice in an interview.
- [ ] Qualifications are accurate, and unfinished study is not shown as completed.
- [ ] Availability and role preferences are up to date.
- [ ] Planned work is never described as finished.
- [ ] The site, résumé PDF and LinkedIn profile agree.
- [ ] Interface text in `content/copy/` is true, including the descriptions of
      [demos, case studies and articles](OWNER_CONTENT_GUIDE.md#interface-text).
- [ ] Spelling and grammar are correct.

## Final release check

- [ ] `pnpm content:validate` exits with code 0.
- [ ] `pnpm content:release-check` exits with code 0.
- [ ] A search of `content/` for `PLACEHOLDER`, ignoring case, finds no unfinished content. The
      release check finds placeholders split across lines, but can miss one without its closing `]`.
- [ ] A search for unfinished notes, such as “TODO” and “TBC”, finds none.
- [ ] There are no Markdown files left from removed projects or articles. Both content commands
      report any that remain.
- [ ] `pnpm build` exits with code 0.

## Content regression checks

Use your real content and a fresh build.

- [ ] Build the site with `pnpm build`, then preview it with `pnpm serve:export`.
- [ ] **Overview:** it fits without scrolling, and nothing is cut off, at each size:
  - [ ] 2560×1440
  - [ ] 1920×1080
  - [ ] 1680×1050
  - [ ] 1600×900
- [ ] **Overview, smaller laptops:** at 1536×864, 1440×900 and 1366×768 the main area may scroll (your
      decision in REVAMP_02.3); nothing overlaps or is cut off.
- [ ] **Names and titles:** your name, title, headline and longest job title fit in the header, the
      Overview and the résumé, including at 320 px wide.
- [ ] **Employment history:** the résumé shows every job, date and achievement correctly, with no
      overlapping text. The Overview shows only the jobs you selected.
- [ ] **Contact details:** long addresses wrap without making the page scroll sideways at 320 px, and
      every link works.
- [ ] **Project cards:** names, summaries, technologies and statuses fit. Filters work, and the
      catalog shows every project. The Overview shows only the featured and selected projects, and its
      bottom row has no gaps.
- [ ] **Case studies:** text, evidence, architecture, links and the table of contents are correct.
- [ ] **Articles:** headings and table-of-contents links work. Long code scrolls inside its box,
      including when you use the keyboard.
- [ ] **Recordings, if any:** each one plays, pauses and seeks, and shows the right poster and
      duration. Try more than one browser. Safari and seeking on the real host are checked in
      BUILD_ORDER_10.
- [ ] **Captions, if any:** they turn on, match the speech and stay readable.
- [ ] **GIFs, if any:** only the still image appears until you play the animation.
- [ ] **Résumé PDF, if provided:** it downloads from both pages, opens and is the right version.
- [ ] **Print:** every page of the printed résumé is complete and readable, with sensible page breaks.
- [ ] **Mobile:** the navigation and footer work at 320, 375, 390 and 768 px. Neither covers any
      content, and no page scrolls sideways.
- [ ] **Metadata:** browser tab titles and descriptions are correct on every type of page.
- [ ] **Accessibility:** automated tests pass. Also check keyboard use, visible focus, 200% zoom,
      320 px reflow, heading order, portrait and GIF `alt` text, and captions. Use a screen reader if
      you can. Automated tests alone do not prove WCAG compliance.
- [ ] **Private evidence:** the privacy test passes, and a search of the new `out/` folder finds no
      `evidenceNote` text or other private information.
- [ ] **All automated checks:** `pnpm check` exits with code 0, with no tests skipped or weakened to
      make it pass. Tests that were already skipped when they do not apply, and the known Windows
      prefetch failure (QA-01), are expected.
- [ ] **Screenshots:** review new screenshots with your real content:
  - [ ] The Overview at all seven sizes above.
  - [ ] Every page at 1440×900 and 390×844, including each project, demonstration and article page
        and the 404 page.
  - [ ] No private information is visible. Never save screenshots in `public/`.
- [ ] If anything changed during these checks, run the release check, build and affected checks again.

## Before deployment

- [ ] You have approved all the content.
- [ ] Deployment has been separately authorized. **Passing these checks does not authorize
      deployment.** Until then, do not deploy.
- [ ] Follow [DEPLOYMENT.md](DEPLOYMENT.md): Linux build, host settings, security headers and the
      post-deployment smoke test.

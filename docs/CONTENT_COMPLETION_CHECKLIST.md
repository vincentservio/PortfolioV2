# Content completion checklist

Use this checklist with the [owner content guide](OWNER_CONTENT_GUIDE.md), which explains the formats,
rules and examples. It lists the 119 placeholders and 3 drafts found by
`pnpm content:release-check` on 2026-12-01.

- **Required:** fill it in.
- **Keep one:** fill it in for everything you keep. You can remove extras, but at least one must
  remain. See [What you can remove](OWNER_CONTENT_GUIDE.md#what-you-can-remove).
- **Optional:** fill it in or remove it.

Tick an item when it is complete **or safely removed**. Field numbers start at 0 and can change when
you remove records. Markdown line numbers also change as you edit. Run the release check for the
current list.

## Before you start

- [ ] Copy `content/`, and `public/` if it exists, to a safe place outside the project. Git can only
      restore what has been committed, and a local commit is not a backup of this computer.
- [ ] Choose a [focused or full launch](OWNER_CONTENT_GUIDE.md#choose-a-launch-plan).
- [ ] Read [Automated tests and your content](OWNER_CONTENT_GUIDE.md#automated-tests-and-your-content).
      You do not need to change tests when you finish your content.

## Release-blocking content

### 1. Profile: `content/data/profile.yaml` (9)

- [ ] `name` (Required): Your professional name
- [ ] `professionalTitle` (Required): Your current or target title
- [ ] `headline` (Required): One sentence about the software you build
- [ ] `introduction` (Required): Your focus and strengths, in a few sentences
- [ ] `availability.label` (Required): Your real availability
- [ ] `portrait.src` (Required): The path of your real photograph
- [ ] `portrait.alt` (Required): A short description of the photograph
- [ ] `engineeringPhilosophy` (Required): How you approach engineering work
- [ ] `rolePreferences[0]` (Optional): A role you want, one per line

Also confirm:

- [ ] `availability.isOpenToOpportunities` is correct. It is set to `true`, without a placeholder.
- [ ] The **required** portrait is a real photo, saved in `public/`, and appears correctly in a browser.
      The release check fails if the file is missing.

### 2. Site metadata: `content/copy/common.yaml` (3)

- [ ] `metadata.title` (Required): Your name and title (two markers, replace both)
- [ ] `metadata.titleTemplate` (Required): Your name after `%s —`
- [ ] `metadata.description` (Required): One sentence describing the site

### 3. Contact: `content/data/socials.yaml` (3)

- [ ] `links[0].href` (Optional): Your GitHub profile address
- [ ] `links[1].href` (Optional): Your LinkedIn profile address
- [ ] `links[2].href` (Optional): Your public professional email

Also confirm:

- [ ] There is at least one genuine way to contact you, and you are happy for it to be public. The
      release check does not require this, but both launch plans do.

### 4. Work experience: `content/data/experience.yaml` (16)

- [ ] `totalExperience` (Optional): Your total experience
- [ ] `positions[0].role` (Required): Your exact job title
- [ ] `positions[0].organization` (Required): The employer
- [ ] `positions[0].start` (Required): The month you started
- [ ] `positions[0].end` (Required): The month you left, or `present`
- [ ] `positions[0].summary` (Required): One line about the role
- [ ] `positions[0].description` (Optional): Your responsibilities and the systems you worked on
- [ ] `positions[0].achievements[0]` (Optional): A result you can support
- [ ] `positions[0].achievements[1]` (Optional): A result you can support
- [ ] `positions[1].role` (Optional): Details of an earlier job (see the same field of `positions[0]`)
- [ ] `positions[1].organization` (Optional): Details of an earlier job (see the same field of `positions[0]`)
- [ ] `positions[1].start` (Optional): Details of an earlier job (see the same field of `positions[0]`)
- [ ] `positions[1].end` (Optional): Details of an earlier job (see the same field of `positions[0]`)
- [ ] `positions[1].summary` (Optional): Details of an earlier job (see the same field of `positions[0]`)
- [ ] `positions[1].description` (Optional): Your responsibilities and the systems you worked on
- [ ] `positions[1].achievements[0]` (Optional): A result you can support

Also confirm:

- [ ] `positions` includes every job you want on the résumé.
- [ ] `overview` lists the one or two job ids to show on the Overview, in the right order. It does not
      name a removed job.

### 5. Skills: `content/data/skills.yaml` (12)

- [ ] `groups[0].skills[0]` (Keep one): A technology you really use
- [ ] `groups[1].skills[0]` (Keep one): A technology you really use
- [ ] `groups[2].skills[0]` (Keep one): A technology you really use
- [ ] `groups[3].skills[0]` (Keep one): A technology you really use
- [ ] `groups[4].skills[0]` (Keep one): A technology you really use
- [ ] `groups[4].skills[1]` (Keep one): A technology you really use
- [ ] `overview[0]` (Keep one): A skill to highlight
- [ ] `overview[1]` (Keep one): A skill to highlight
- [ ] `overview[2]` (Keep one): A skill to highlight
- [ ] `overview[3]` (Keep one): A skill to highlight
- [ ] `overview[4]` (Keep one): A skill to highlight
- [ ] `overview[5]` (Keep one): A skill to highlight

### 6. Education: `content/data/qualifications.yaml` (3)

- [ ] `education[0].qualification` (Optional): Your real qualification
- [ ] `education[0].institution` (Optional): Where you earned it
- [ ] `education[0].completed` (Optional): When you finished

### 7. Projects: `content/data/projects.yaml` (12)

- [ ] `projects[0].architecture.caption` (Optional): A caption for the real design
- [ ] `projects[0].architecture.stages[0].name` (Optional): The name of a real stage
- [ ] `projects[0].architecture.stages[0].description` (Optional): What that stage really does
- [ ] `projects[0].architecture.stages[1].name` (Optional): The name of a real stage
- [ ] `projects[0].architecture.stages[1].description` (Optional): What that stage really does
- [ ] `projects[0].architecture.stages[2].name` (Optional): The name of a real stage
- [ ] `projects[0].architecture.stages[2].description` (Optional): What that stage really does
- [ ] `projects[0].architecture.stages[3].name` (Optional): The name of a real stage
- [ ] `projects[0].architecture.stages[3].description` (Optional): What that stage really does
- [ ] `projects[0].claimStatus` (Keep one): Your decision after checking the whole record
- [ ] `projects[1].claimStatus` (Keep one): Your decision after checking the whole record
- [ ] `projects[2].claimStatus` (Keep one): Your decision after checking the whole record

Before changing a `claimStatus`, check the whole record, including details without placeholders:

- [ ] Every project you keep has an accurate `name`, `summary`, `status`, `technologies` and
      `categories`.
- [ ] The featured project's `illustration` is accurate, uses synthetic values and says so.
- [ ] If the featured project is unfinished, its `summary` says so. Its card does not show its status.
- [ ] Exactly one project has `isFeatured: true`.
- [ ] `overview` lists up to two other projects to show on the Overview, in the right order, or is `[]`.
      It does not name the featured project or a removed one.
- [ ] Each `repositoryUrl` opens while signed out, and the repository contains no secrets or private
      data, including in its history.

### 8. Metrics: `content/data/metrics.yaml` (12)

- [ ] `metrics[0].value` (Keep one): The measured value
- [ ] `metrics[0].label` (Keep one): What the value measures
- [ ] `metrics[0].claimStatus` (Keep one): Your decision after checking the value
- [ ] `metrics[1].value` (Keep one): The measured value
- [ ] `metrics[1].label` (Keep one): What the value measures
- [ ] `metrics[1].claimStatus` (Keep one): Your decision after checking the value
- [ ] `metrics[2].value` (Keep one): The measured value
- [ ] `metrics[2].label` (Keep one): What the value measures
- [ ] `metrics[2].claimStatus` (Keep one): Your decision after checking the value
- [ ] `metrics[3].value` (Keep one): The measured value
- [ ] `metrics[3].label` (Keep one): What the value measures
- [ ] `metrics[3].claimStatus` (Keep one): Your decision after checking the value

### 9. Case study: `content/case-studies/clipboard-security-sanitizer.md` (11)

- [ ] `## Overview (line 16)` (Keep one): Real content for this section
- [ ] `## Problem (line 20)` (Keep one): Real content for this section
- [ ] `## Requirements (line 24)` (Keep one): Real content for this section
- [ ] `## System architecture (line 28)` (Keep one): Real content for this section
- [ ] `## Implementation approach (line 32)` (Keep one): Real content for this section
- [ ] `## Technical challenges (line 36)` (Keep one): Real content for this section
- [ ] `## Engineering trade-offs (line 40)` (Keep one): Real content for this section
- [ ] `## Testing strategy (line 44)` (Keep one): Real content for this section
- [ ] `## Results (line 48)` (Keep one): Real content for this section
- [ ] `## Known limitations (line 52)` (Keep one): Real content for this section
- [ ] `## Future improvements (line 56)` (Keep one): Real content for this section

### 10. Additional project case studies

To remove a project, follow
[Remove an unfinished project](OWNER_CONTENT_GUIDE.md#remove-an-unfinished-project).

#### `content/case-studies/ai-resume-workspace.md` (5)

- [ ] `## Overview (line 9)` (Keep one): Real content for this section
- [ ] `## Problem (line 13)` (Keep one): Real content for this section
- [ ] `## Completed work (line 17)` (Keep one): Real content for this section
- [ ] `## Planned work (line 21)` (Keep one): Real content for this section
- [ ] `## Known limitations (line 25)` (Keep one): Real content for this section

#### `content/case-studies/response-lab.md` (4)

- [ ] `## Proposed problem (line 10)` (Keep one): Real content for this section
- [ ] `## Intended approach (line 14)` (Keep one): Real content for this section
- [ ] `## Current status (line 18)` (Keep one): Real content for this section
- [ ] `## Feasibility questions (line 22)` (Keep one): Real content for this section

### 11. Demonstrations: `content/data/demos.yaml` (6)

- [ ] `demos[0].summary` (Keep one): What the recording shows, or will show if planned
- [ ] `demos[0].walkthrough[0]` (Optional): A step in the recording
- [ ] `demos[0].walkthrough[1]` (Optional): A step in the recording
- [ ] `demos[0].walkthrough[2]` (Optional): A step in the recording
- [ ] `demos[1].summary` (Keep one): What the recording shows, or will show if planned
- [ ] `demos[2].summary` (Keep one): What the recording shows, or will show if planned

Also confirm:

- [ ] Every `title` is accurate.
- [ ] Every `planned` record clearly describes a plan, and every `available` record has a real
      recording.
- [ ] Every video has the correct `hasAudio`. If it is `true`, the video has synchronized captions,
      even if it also has a transcript.

### 12. Articles

#### `content/data/articles.yaml` (3 placeholders)

- [ ] `articles[0].summary` (Keep one): What the finished article explains
- [ ] `articles[1].summary` (Keep one): What the finished article explains
- [ ] `articles[2].summary` (Keep one): What the finished article explains

#### Draft decisions (3)

Publish each draft with `status: published` and its real `publishedOn` date, or
[remove it safely](OWNER_CONTENT_GUIDE.md#remove-an-unfinished-article).

- [ ] `utf8-boundary-failures` (`articles[0].status`): published or removed. If removed, move
      `isFeatured: true` to another article.
- [ ] `security-critical-sanitizer-testing` (`articles[1].status`): published or removed.
- [ ] `golden-regression-testing` (`articles[2].status`): published or removed.
- [ ] At least one article is published, and exactly one has `isFeatured: true`.
- [ ] Every title, topic, project link and related article is accurate.
- [ ] No `relatedArticles` list names a removed article.
- [ ] You have run all code examples, can share them, and used only synthetic credentials.

#### `content/articles/utf8-boundary-failures.md` (6)

- [ ] `## The problem (line 10)` (Keep one): Real, reviewed writing for this section
- [ ] `## Understanding UTF-8 byte boundaries (line 14)` (Keep one): Real, reviewed writing for this section
- [ ] `## Root cause investigation (line 18)` (Keep one): Real, reviewed writing for this section
- [ ] `## The correction (line 22)` (Keep one): Real, reviewed writing for this section
- [ ] `## Regression testing (line 26)` (Keep one): Real, reviewed writing for this section
- [ ] `## Lessons learned (line 30)` (Keep one): Real, reviewed writing for this section

#### `content/articles/security-critical-sanitizer-testing.md` (8)

- [ ] `## Security requirements (line 9)` (Keep one): Real, reviewed writing for this section
- [ ] `## Detection and redaction correctness (line 13)` (Keep one): Real, reviewed writing for this section
- [ ] `## Edge cases (line 17)` (Keep one): Real, reviewed writing for this section
- [ ] `## False-positive considerations (line 21)` (Keep one): Real, reviewed writing for this section
- [ ] `## Property-based testing (line 25)` (Keep one): Real, reviewed writing for this section
- [ ] `## Regression coverage (line 29)` (Keep one): Real, reviewed writing for this section
- [ ] `## Performance considerations (line 33)` (Keep one): Real, reviewed writing for this section
- [ ] `## Known limitations (line 37)` (Keep one): Real, reviewed writing for this section

#### `content/articles/golden-regression-testing.md` (6)

- [ ] `## The purpose of golden testing (line 9)` (Keep one): Real, reviewed writing for this section
- [ ] `## Identifying an incorrect baseline (line 13)` (Keep one): Real, reviewed writing for this section
- [ ] `## Reviewing intentional output changes (line 17)` (Keep one): Real, reviewed writing for this section
- [ ] `## Separating corrections from regressions (line 21)` (Keep one): Real, reviewed writing for this section
- [ ] `## Approving a new baseline (line 25)` (Keep one): Real, reviewed writing for this section
- [ ] `## Lessons learned (line 29)` (Keep one): Real, reviewed writing for this section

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
- [ ] You can discuss every listed skill in an interview.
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
  - [ ] 1536×864
  - [ ] 1440×900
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
  - [ ] The Overview at all six sizes above.
  - [ ] Every page at 1440×900 and 390×844, including each project, demonstration and article page
        and the 404 page.
  - [ ] No private information is visible. Never save screenshots in `public/`.
- [ ] If anything changed during these checks, run the release check, build and affected checks again.

## Before deployment

- [ ] You have approved all the content.
- [ ] BUILD_ORDER_10 has been separately authorized. **Passing these checks does not authorize
      deployment.** Until then, do not deploy.

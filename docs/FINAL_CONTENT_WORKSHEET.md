# Final content worksheet

One place to finish your portfolio's content before deployment. Work through it top to bottom and tick
each box when the item is **done or deliberately removed**.

- **Prepared:** 2026-12-14, from the files in `content/` and `public/` and the output of
  `pnpm content:release-check`.
- **Starting point:** **59 placeholders and 3 draft articles.** The release check exits with code 1 until
  they are resolved, which is expected.
- **Line numbers** are those of 2026-12-14. They move as you edit, so re-run `pnpm content:release-check`
  for the live list.
- **Formats and rules** are in [OWNER_CONTENT_GUIDE.md](OWNER_CONTENT_GUIDE.md), and this worksheet links to
  the right section for each item.
- **Nothing here** asks you to change React code, styles, tests or dependencies.

**How to read each item**

| Label               | Meaning                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------- |
| **File / field**    | Exactly where to edit. `projects[0]` is the first record in the file's list (counting from 0) |
| **Now**             | What the file contains today                                                                  |
| **Needed**          | The information only you can provide                                                          |
| **On the site**     | Where visitors will see it                                                                    |
| **Length**          | A recommendation for readability and layout, not a validation rule unless it says "limit"     |
| **Blocks release?** | **Yes**: the release check fails until it is resolved. **No**: recommended or optional        |
| **Evidence**        | What you should be able to point to before publishing it                                      |

**Ground rules**

- Write only what is true today.
- Label planned work as planned.
- Never estimate a number to fill a space.
- Optional information you do not have should be **removed**, not left as a placeholder.
- Use synthetic data in every screenshot, recording and example.

**Before you start**

- [ ] Back up `content/` and `public/` outside the project folder. A local commit is not a backup.
- [ ] Decide on a launch plan. Every other decision depends on it.
  - **Focused launch:** ScriptBoard plus at least one published article. The other projects and articles
    can be removed.
  - **Full launch:** every project and article finished.
  - Guide: [Choose a launch plan](OWNER_CONTENT_GUIDE.md#choose-a-launch-plan). Record your choice:
    - [ ] Focused
    - [ ] Full
- [ ] For each item that you decide to remove instead of complete, follow the removal procedure linked
      in that section. Removing things in the wrong order breaks validation.

---

## 1. ScriptBoard project

ScriptBoard is the first record in `content/data/projects.yaml` (`projects[0]`, `slug:
clipboard-security-sanitizer`). The slug is kept so existing addresses keep working, and the site
shows the name **ScriptBoard**.

The record's name, summary, status, technologies, categories, illustration and feature previews came
from the design reference and the earlier code audit. **You have not confirmed them yet.** Changing
`claimStatus` is how you confirm them, so it comes last in this section.

### 1.1 Confirm the existing details (truth review)

These are not placeholders, but they are published as your claims.

- [ ] **`projects[0].summary`** (lines 58–60)
  - **Now:** "A developer-focused clipboard workspace to streamline repetitive workflows, transform
    copied content, organize snippets and protect sensitive information."
  - **Needed:** confirm that each capability it names works today ("transform copied content",
    "organize snippets"), or rewrite it. The featured card does **not** show the project's status, so if
    parts are unfinished, the summary should say so.
  - **On the site:** the Overview's featured card, `/projects`, the case study header and the résumé's
    project list.
  - **Length:** keep it about as long as now (about 160 characters, 1–2 sentences), so the Overview
    card keeps its height.
  - **Blocks release?** Through `claimStatus` (1.3).
- [ ] **`projects[0].status`** (line 61): now `inDevelopment`. Confirm it, or change it to `completed`
      only if everything the case study describes is built. Shown on `/projects` and the case study.
- [ ] **`projects[0].technologies`** (lines 62–66): now Rust, Tauri, Security, Testing. Confirm that
      each is used in ScriptBoard today. Security and Testing are practices rather than technologies;
      keep or replace them as you prefer. Shown as tags on the Overview card, `/projects` and the
      case study.
- [ ] **`projects[0].categories`** (lines 67–70): now productivity, desktop, security. These are the
      `/projects` filters it appears under; confirm them.
- [ ] **`projects[0].illustration`** (lines 100–118): a drawn before-and-after with synthetic values,
      window title "Clipboard Sanitizer" and the caption "Illustration with synthetic values, not a
      product screenshot."
  - Confirm that it matches what the sanitizer really does, including the "[REDACTED]" output style.
    The feature preview says "labelled markers"; make the two consistent.
  - It is shown only while no feature preview is `confirmed`. Today two are, so the illustration is
    not visible. Keep it as a fallback or delete it.
- [ ] **No `repositoryUrl`.** Optional. If you add a public `https://` repository link, first check the
      repository and its history for secrets, private code and personal data
      ([guide §7](OWNER_CONTENT_GUIDE.md#7-featured-project-information)).

### 1.2 Feature previews (`projects[0].showcase`, lines 77–99)

| Preview           | `label`     | `availability` now | Shown on the site? |
| ----------------- | ----------- | ------------------ | ------------------ |
| `app-ui`          | App UI      | `confirmed`        | Yes                |
| `smart-paste`     | Smart Paste | `unconfirmed`      | No                 |
| `smart-favorites` | Favorites   | `unconfirmed`      | No                 |
| `sanitizer`       | Sanitizer   | `confirmed`        | Yes                |

- [ ] **App UI and Sanitizer:** "confirmed" was set from a source-code audit (claims ledger, commit
      `6a4183a`), not from you using the application.
  - Open ScriptBoard and use each feature end to end.
  - Check that each `description` (limit 120 characters) matches what you see.
  - If either does not work today, set it to `unconfirmed`.
- [ ] **Smart Paste and Favorites:** no implementation was found in the audited source. Keep them
      `unconfirmed` until you have used them in the running application. Never set `confirmed` based
      on plans, documentation or a screenshot.
- **On the site:** the tabs beside the Overview's featured card. Only `confirmed` previews appear.
- **Blocks release?** No. Screenshots are section 3.

### 1.3 Confirm the record

- [ ] **`projects[0].claimStatus`** (line 72)
  - **Now:** `placeholder`. Visible effect: a "Draft" badge on the case study page.
  - **Needed:** after completing 1.1, 1.2, section 2 and section 8, set it to `reported`. Use
    `verified` only if you add an `evidenceUrl` (public `https://`) or a private `evidenceNote`, and have
    checked the evidence yourself.
  - **Blocks release?** **Yes.**
  - **Evidence:** for `reported`, your own confirmation. For `verified`, a public link (repository,
    release, recording) or a note saying where private evidence is kept. The note is never shown, but it
    is stored in the repository.
  - Then add a row to the ledger in [CLAIMS_LEDGER.md](CLAIMS_LEDGER.md#ledger).

---

## 2. ScriptBoard case study

**File:** `content/case-studies/clipboard-security-sanitizer.md`, shown at
`/projects/clipboard-security-sanitizer`.

- Each `## ` heading becomes a section and a table-of-contents entry.
- A section that is still a placeholder shows "To be written".
- Rules (links, code blocks, no images or tables):
  [guide §9](OWNER_CONTENT_GUIDE.md#9-featured-project-case-study).

| ✓   | Section (line)                           | Needed                                                                                   | Length                    | Blocks release?                    |
| --- | ---------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------- | ---------------------------------- |
| [ ] | Product overview (19)                    | What ScriptBoard is, who it is for, what it solves today                                 | 2–3 sentences             | **Yes**                            |
| [ ] | Application interface (23)               | How the main window is organized: history, search, filters, actions, settings            | 1–2 paragraphs            | **Yes**                            |
| [ ] | Smart Paste (27)                         | What happens when a structured object is copied and converted, supported types, limits   | 1–2 paragraphs, or remove | **Yes** (write, relabel or delete) |
| [ ] | Smart Favorites & Command History (31)   | How frequent content and commands are found, ranked, searched, filtered, masked          | 1–2 paragraphs, or remove | **Yes** (write, relabel or delete) |
| [ ] | Security Sanitizer (35)                  | What it detects and redacts, how it is triggered, where the output goes                  | 1–3 paragraphs            | **Yes**                            |
| [ ] | Technical architecture (39)              | How the desktop shell, interface and native side fit together, with real component names | 2–3 paragraphs            | **Yes**                            |
| [ ] | Engineering challenges (43)              | One or two hard problems and how you debugged and solved them                            | 2–4 paragraphs            | **Yes**                            |
| [ ] | Testing and performance (47)             | How it is tested and what was measured                                                   | 1–3 paragraphs            | **Yes**                            |
| [ ] | Technical decisions and limitations (51) | Alternatives considered, what each choice gave up, what it does not handle yet           | 1–3 paragraphs or a list  | **Yes**                            |

**Smart Paste and Smart Favorites sections:** while the features are unconfirmed, do one of:

- delete the section;
- retitle it and write it clearly as planned work (for example, start with "Planned:");
- write it as a description of a working feature, only once the feature works and its preview is
  `confirmed`.

Total recommended length: 900–1,800 words. Recruiters skim; one concrete example per section beats
general statements.

**Evidence:** every number in the text (test counts, timings, sizes) needs the evidence described in
[Before you confirm a claim](OWNER_CONTENT_GUIDE.md#before-you-confirm-a-claim). Numbers in Markdown
have no `claimStatus`, so the release check cannot catch an unsupported one.

### ScriptBoard question worksheet

Answer these in your own notes first, then turn the answers into the sections above. Questions are
omitted where the content files already hold the answer (name, summary, technologies, status).

**The problem**

1. Before ScriptBoard, what did you do by hand that annoyed or slowed you down? Give one real example
   of a day it happened.
2. What do existing clipboard managers get wrong for developers specifically?
3. What can go wrong when a secret or personal data is pasted somewhere it should not be? Have you seen
   it happen (without naming anyone)?

**Why you built it** 4. Why build it yourself instead of using an existing tool? 5. Who is it for: you only, your team, developers in general? Who has used it besides you?

**Your contribution** 6. Did you build it alone? If not, which parts are yours? 7. What did you build first, and what came later?

**Technical architecture** (also feeds section 8) 8. What happens, step by step, between copying text and seeing it in ScriptBoard? 9. Which work is done in Rust and which in the interface? How do they communicate (Tauri commands,
events, something else)? 10. Where is clipboard history stored? Is it encrypted, and how long is it kept? 11. Which operating systems does it run on today, and which have you actually tested?

**Important features** (only what works today) 12. Which three things would you show a recruiter in a two-minute demo? 13. How does the sanitizer decide what is sensitive: patterns, rules, entropy checks, a list? Which
kinds of value does it cover today (API keys, passwords, email addresses, others)? 14. When does sanitizing happen: automatically on copy, on paste, or when you ask? 15. What exactly replaces a detected value? Is it the "[REDACTED]" style in the illustration, or a
labelled marker?

**Engineering challenges** 16. What was the hardest bug? How did you notice it, and what evidence led you to the cause? 17. Was there a platform-specific problem (clipboard permissions, background behaviour, system
tray)? How did you solve it?

**Decisions and trade-offs** 18. Why Rust and Tauri rather than Electron or a native app? What did that choice cost you? 19. Where did you choose simplicity over features, or safety over convenience?

**Testing** 20. How is the sanitizer tested: unit tests, property-based tests, golden files, manual checks? Can you
give today's test count, with the date you ran it? 21. How do you make sure a change never lets a secret through?

**Performance** 22. Have you measured anything: time to detect or sanitize, memory, start-up time, history size? If
yes, record the hardware, data and number of runs. If not, leave performance out.

**Known limitations** 23. What does the sanitizer miss or over-redact today? 24. What is unfinished, and what is planned next?

**Actual outcomes** 25. What has changed for you (or anyone else) since using it? Only include outcomes you can describe
honestly; "I use it daily for X" is a real outcome.

---

## 3. ScriptBoard screenshots

**None exist yet.** Each confirmed preview currently shows an honest "Screenshot to be added" frame
(`showcase.mediaPlaceholder` in `copy/projects.yaml`). **Blocks release? No**, but they make the
featured card much stronger. Guide: [Screenshots](OWNER_CONTENT_GUIDE.md#screenshots).

**Do not fabricate.** Capture the real running application only: no mock-ups, edited UI or generated
images. Never use real clipboard history. Fill it with synthetic entries first.

| ✓   | Preview (`showcase[].id`) | File to create                                            | Add to `projects.yaml`                                                      | When                               |
| --- | ------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------- |
| [ ] | `app-ui`                  | `public/images/projects/scriptboard/app-overview.webp`    | `image: { src: /images/projects/scriptboard/app-overview.webp, alt: … }`    | Now (preview is confirmed)         |
| [ ] | `sanitizer`               | `public/images/projects/scriptboard/sanitizer.webp`       | `image: { src: /images/projects/scriptboard/sanitizer.webp, alt: … }`       | Now (preview is confirmed)         |
| [ ] | `smart-paste`             | `public/images/projects/scriptboard/smart-paste.webp`     | `image: { src: /images/projects/scriptboard/smart-paste.webp, alt: … }`     | Only after you confirm the feature |
| [ ] | `smart-favorites`         | `public/images/projects/scriptboard/smart-favorites.webp` | `image: { src: /images/projects/scriptboard/smart-favorites.webp, alt: … }` | Only after you confirm the feature |

| Requirement    | Value                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------- |
| Format         | WebP (recommended); PNG if text looks soft; `.jpg`/`.jpeg` accepted                                         |
| Shape and size | 16:9, **1600 × 900** recommended, at least 1280 × 720                                                       |
| File size      | Under 300 KB where possible                                                                                 |
| Content        | The application window only: no desktop, frames, shadows or effects                                         |
| File names     | Lowercase words joined by single hyphens, lowercase extension, inside `public/images/projects/scriptboard/` |
| `alt`          | What the screenshot shows (the window and its state), not the file name                                     |

Per screenshot, what to show:

- **App UI:** the history window with several synthetic clips of different types (text, code, URL), the
  search box and content-type filters visible, and at least one pinned clip.
- **Sanitizer:** a synthetic secret (for example a made-up API key such as `sk_test_example123`) before
  and after sanitizing, with the replacement marker visible.
- **Smart Paste** (once confirmed): the copied structured object and the generated type, side by side.
- **Favorites** (once confirmed): the ranked list with search or filters in use, and masked entries if
  that is a feature.

Before adding each file, check every pixel for real credentials, personal data, real clipboard entries,
notifications, other apps and your username.

The images can be opened full size ("View larger"), so text must be readable at 100%.

**Check:** `pnpm content:validate` (it fails if a configured file is missing or misnamed), then
`pnpm build` and open each Overview tab.

---

## 4. ScriptBoard feature demonstrations

**File:** `content/data/demos.yaml`. Each record is a page at `/demos/<slug>` and a card on `/demos`;
the project's case study and feature preview link to it. A record can stay `availability: planned`:
**no recording is needed to release**, but the placeholders in it are.

### 4.1 The existing ScriptBoard record (`demos[0]`)

- [ ] **`demos[0].title`** (line 32)
  - **Now:** "Clipboard Security Sanitizer walkthrough". This is not a placeholder, but it uses the
    project's old name.
  - **Needed:** decide whether it should mention ScriptBoard (for example "ScriptBoard sanitizer
    walkthrough"). The `slug` stays the same.
  - **On the site:** `/demos` and its page heading.
  - **Blocks release?** No.
- [ ] **`demos[0].summary`** (line 33)
  - **Now:** `[PLACEHOLDER: One sentence on what the recording will show.]`
  - **Needed:** one sentence. While it is planned, describe the planned recording ("A planned
    recording of …"). Once it is recorded, describe what it shows.
  - **On the site:** the card on `/demos` and the demonstration page.
  - **Length:** 1 sentence, under 160 characters.
  - **Blocks release?** **Yes.**
- [ ] **`demos[0].walkthrough[0]`, `[1]` and `[2]`** (lines 37–39)
  - **Now:** three placeholder steps (copy text with a synthetic API key; show detection; paste and
    show the redacted output).
  - **Needed:** the real steps, in order, matching how the sanitizer actually works (see question 14).
    You can delete the whole `walkthrough` field instead.
  - **On the site:** the numbered steps on the demonstration page.
  - **Length:** 3–6 steps, one short sentence each.
  - **Blocks release?** **Yes** (write the steps or delete the field).

### 4.2 Recording files (optional)

Set `availability: available` and add `media` **only once the files exist**. Exact files, named after
the demonstration's slug:

| ✓   | File                                                                     | Format / size                                          | Field in `demos[0].media`                         |
| --- | ------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------- |
| [ ] | `public/videos/clipboard-security-sanitizer-walkthrough.mp4`             | MP4, H.264 video, AAC audio; 1920 × 1080 or 1280 × 720 | `sources` (list it first)                         |
| [ ] | `public/videos/clipboard-security-sanitizer-walkthrough.webm` (optional) | WebM, same recording                                   | `sources` (second)                                |
| [ ] | `public/images/clipboard-security-sanitizer-walkthrough.jpg`             | 16:9 frame from the recording, same size               | `poster` (recommended)                            |
| [ ] | `public/videos/clipboard-security-sanitizer-walkthrough.vtt`             | WebVTT                                                 | `captions: { src, language: en, label: English }` |

Also set:

- `duration: "m:ss"`, the real length;
- `hasAudio: true` or `false`;
- `recordedOn: YYYY-MM-DD` (optional), beside `media`, not inside it.

Caption rules:

- **With narration:** synchronized captions are required.
- **Silent:** captions or a `transcript` describing what happens on screen.

As a short silent clip, a GIF is the alternative:

- `public/images/clipboard-security-sanitizer-walkthrough.gif`, plus a still of the same size:
  `public/images/clipboard-security-sanitizer-walkthrough.png`.
- Set `type: gif`, `src`, `still`, `alt`, `width` and `height` (the real pixel size, for example 1280 × 720).

Folders: videos and captions go directly in `public/videos/`, posters and GIFs directly in
`public/images/`. Subfolders are not allowed there. Guide: [Video](OWNER_CONTENT_GUIDE.md#video),
[Captions](OWNER_CONTENT_GUIDE.md#captions), [GIF](OWNER_CONTENT_GUIDE.md#gif).

Before publishing a recording, watch every frame and listen to all of it for real credentials,
clipboard contents, notifications and personal data.

- [ ] **Link the preview to the recording:** once `demos[0]` is `available`, add
      `demo: clipboard-security-sanitizer-walkthrough` to the `sanitizer` preview in `projects.yaml`. A
      "watch" link then appears on the featured card. It can only name a demonstration of the same
      project.

### 4.3 Other genuine ScriptBoard demonstrations (optional)

Only the sanitizer walkthrough record exists. To demonstrate the App UI, or Smart Paste or Favorites
once confirmed:

1. Add a new record to `demos.yaml` with a new slug, for example `scriptboard-app-overview`, and
   `project: clipboard-security-sanitizer`.
2. Name its files after that slug, following the rules above.
3. Set its `demo:` on the matching preview.

Do not add a record for an unconfirmed feature.

---

## 5. Engineering achievements and metrics

No placeholders remain here, so **nothing in this section is checked by the release check**. These are
truth-review items, and the most likely to be questioned in an interview.

**File:** `content/data/metrics.yaml`, shown as the four figures at the top right of the Overview.

| ✓   | `id`                 | Value and label (now)                                             | `claimStatus` |
| --- | -------------------- | ----------------------------------------------------------------- | ------------- |
| [ ] | `daily-users`        | 4.5M+ — Daily users on the FanDuel platform I built for           | reported      |
| [ ] | `portfolio-reach`    | ~70% — Of FanDuel's app portfolio I contributed code to           | reported      |
| [ ] | `unit-test-coverage` | 85%+ — Unit test coverage maintained with Jest                    | reported      |
| [ ] | `rewards-errors`     | <15/day — Rewards transfer errors after my error-handling refresh | reported      |

**Inconsistencies found.** Resolve these before release. They were not changed for you.

- [ ] **Daily users: 1.5M+ or 4.5M+?** Three places disagree:
  - `metrics.yaml` (`daily-users`) says **4.5M+**.
  - The [claims ledger](CLAIMS_LEDGER.md#ledger) records **1.5M+**.
  - In `content/data/experience.yaml`, the Software Engineer II `summary` (line 26, shown on the
    Overview timeline) says **1.5M+**, while its fourth achievement (line 32, on the résumé) says
    **4.5M+**.

  Decide which figure is correct, or whether they measure different things, and make all three
  agree.

- [ ] **Identical dates for two positions.** In `experience.yaml`, both `fanduel-software-engineer-ii`
      and `fanduel-software-engineer` run **2023-03 to 2026-06** (lines 24–25 and 43–44). If the
      Software Engineer role came first, correct its dates. The Overview timeline and the résumé both
      show them.
- [ ] **Metrics are not linked to a project.** None has a `project` field, which is correct: they are
      FanDuel results. (The guide's table in §10 says all four belong to ScriptBoard; that table is out
      of date.) Do not link FanDuel numbers to ScriptBoard.

For each metric:

- [ ] Confirm that you can explain how the number was measured (tool, period, scope) in an interview.
- [ ] Use `verified` only if you add an `evidenceUrl` or a private `evidenceNote` and have checked the
      evidence yourself. FanDuel evidence is likely confidential: `reported` is the honest default.
- [ ] Update the ledger row to match the published value.

**Evidence:** for each figure, know where the source is (dashboard, report, review) even if you never
publish it. Do not put confidential details in `evidenceNote` or the ledger; both are in the repository.

Optional ScriptBoard metric: add one only if you have measured it (for example today's test count,
with the date). Give it `project: clipboard-security-sanitizer`, and it appears under "Engineering
evidence" on the case study. The Overview shows at most four metrics.

---

## 6. Supporting projects

Two other projects appear on the Overview's lower row (`overview:` in `projects.yaml`, lines 48–50),
on `/projects` and on the résumé.

For each, either **complete** it (an honest `planned` project is allowed) or **remove** it with
[Remove an unfinished project](OWNER_CONTENT_GUIDE.md#remove-an-unfinished-project). Removal touches
`projects.yaml`, `demos.yaml`, the case study file and the Overview list. The guide gives the order.

### 6.1 AI Resume Workspace (`projects[1]`, `slug: ai-resume-workspace`)

- [ ] Decide:
  - [ ] Complete
  - [ ] Remove
- [ ] **Confirm or rewrite** these existing fields (not placeholders, but your claims):
  - `summary` (lines 135–137): "An AI-assisted résumé management system with controlled editing,
    version history and human approval."
  - `status`: `inDevelopment`.
  - `technologies`: React, Python, PostgreSQL.
  - `categories`: ai, full-stack.
- [ ] **`projects[1].claimStatus`** (line 146): now `placeholder`. Set it to `reported` after the case
      study is done. **Blocks release: yes.**
- [ ] **Demonstration `demos[1].summary`** (`demos.yaml` line 44): now `[PLACEHOLDER: One sentence on
what the recording will show.]`. One sentence describing the planned recording. **Blocks release:
      yes.**

### 6.2 ResponseLab (`projects[2]`, `slug: response-lab`)

- [ ] Decide:
  - [ ] Complete as `planned`
  - [ ] Remove
- [ ] **Confirm or rewrite** these existing fields:
  - `summary` (lines 151–153): "An API response stress lab for testing frontend resilience against
    failures, delays and edge cases."
  - `status`: `planned`.
  - `technologies`: TypeScript, Docker, Testing.
  - `categories`: testing, developer-tools.

  For a planned project, the technologies should be your intended stack.

- [ ] **`projects[2].claimStatus`** (line 162): now `placeholder`. **Blocks release: yes.**
- [ ] **Demonstration `demos[2].summary`** (`demos.yaml` line 50): now `[PLACEHOLDER: One sentence on
what the recording will show, once the project exists.]`. **Blocks release: yes.**

**If you remove both:** set `overview: []` in `projects.yaml`. The Overview's lower row still fills its
width (tested).

---

## 7. Other case studies

Rules as in section 2. Each file is shown at `/projects/<slug>`.

### 7.1 `content/case-studies/ai-resume-workspace.md` (5 sections, all block release)

| ✓   | Section (line)         | Needed                                                           | Length                   |
| --- | ---------------------- | ---------------------------------------------------------------- | ------------------------ |
| [ ] | Overview (9)           | What the workspace is for and its current state                  | 2–3 sentences            |
| [ ] | Problem (13)           | The problem with editing résumés by hand or with unsupervised AI | 1 paragraph              |
| [ ] | Completed work (17)    | Only what is built and working today                             | 1–2 paragraphs or a list |
| [ ] | Planned work (21)      | What is designed but not built, labelled as planned              | A short list             |
| [ ] | Known limitations (25) | Current gaps and open questions                                  | A short list             |

**Question worksheet: AI Resume Workspace**

1. **Problem:** what went wrong when you edited résumés by hand or with an AI tool without control?
2. **Why:** why build a workspace instead of using a chat assistant directly?
3. **Contribution:** is this a solo project? Which parts are yours?
4. **Architecture:** how do the React interface, the Python side and PostgreSQL divide the work?
   Which AI model or service is used, and how is it called?
5. **Features (working today only):** what do "controlled editing", "version history" and "human
   approval" mean in practice? What does a user click, and what happens?
6. **Challenges:** what was hardest: prompt reliability, diffing versions, keeping facts unchanged?
7. **Decisions and trade-offs:** why require human approval for every change? What does that cost in
   speed?
8. **Testing:** how do you check that the AI never invents experience or changes facts?
9. **Performance:** anything measured (response time, cost per edit)? If not, leave it out.
10. **Limitations:** what does it not do yet? What data does it store, and where?
11. **Outcomes:** have you used it for a real application? What changed?

### 7.2 `content/case-studies/response-lab.md` (4 sections, all block release)

A planned project describes intentions, not results.

| ✓   | Section (line)             | Needed                                                     | Length         |
| --- | -------------------------- | ---------------------------------------------------------- | -------------- |
| [ ] | Proposed problem (10)      | The frontend resilience problem the lab should expose      | 1 paragraph    |
| [ ] | Intended approach (14)     | How you plan to simulate failures, delays and edge cases   | 1–2 paragraphs |
| [ ] | Current status (18)        | What exists today, if anything, and what comes next        | 2–4 sentences  |
| [ ] | Feasibility questions (22) | The open questions that decide whether and how it is built | A short list   |

**Question worksheet: ResponseLab**

1. **Problem:** which real frontend failure (from your own work, described without confidential
   detail) made you want this? Think slow APIs, malformed responses or partial outages.
2. **Why:** what do existing mocking or chaos tools not give you?
3. **Intended architecture:** a proxy in front of a real API, a mock server, or a browser extension?
   Why Docker?
4. **Intended features:** which failure modes come first (latency, error codes, truncated JSON,
   timeouts)?
5. **Decisions:** what will you deliberately leave out of the first version?
6. **Testing:** how would you know the lab itself is correct?
7. **Status:** has any code been written? Be exact: "not started" is an acceptable answer.
8. **Feasibility:** what could make you drop or change the idea?

---

## 8. Project architecture

**File:** `content/data/projects.yaml`, ScriptBoard's `architecture` block (lines 120–130). It is shown
as a simple left-to-right diagram, "Architecture overview", on the case study page, above the
Markdown sections.

**All 9 values are placeholders. Blocks release: yes** (write them, or delete the whole `architecture`
block).

| ✓   | Field (line)                  | Now                                             | Needed                                        | Length                           |
| --- | ----------------------------- | ----------------------------------------------- | --------------------------------------------- | -------------------------------- |
| [ ] | `architecture.caption` (121)  | Draft outline of the data flow, to be confirmed | One sentence saying what the diagram shows    | Under 100 characters             |
| [ ] | `stages[0].name` (123)        | Clipboard capture                               | The real first stage's name                   | 1–3 words                        |
| [ ] | `stages[0].description` (124) | How clipboard content is read                   | What happens in it, with real component names | 1 sentence, under 100 characters |
| [ ] | `stages[1].name` (125)        | Detection                                       | Second stage                                  | 1–3 words                        |
| [ ] | `stages[1].description` (126) | How sensitive values are recognized             | —                                             | 1 sentence                       |
| [ ] | `stages[2].name` (127)        | Redaction                                       | Third stage                                   | 1–3 words                        |
| [ ] | `stages[2].description` (128) | How matches are replaced                        | —                                             | 1 sentence                       |
| [ ] | `stages[3].name` (129)        | Sanitized output                                | Fourth stage                                  | 1–3 words                        |
| [ ] | `stages[3].description` (130) | Where the cleaned text goes                     | —                                             | 1 sentence                       |

- The draft stages describe only the sanitizer. If ScriptBoard's real flow is broader (capture → store
  → search → paste, with sanitizing as one step), describe that instead.
- At least 2 stages are required; 3–5 read best. Names must be unique.
- **Evidence:** each stage should match a part of the code you could point to in an interview.
- Use your answers to questions 8–11 in section 2. Keep the diagram consistent with the "Technical
  architecture" section of the case study.

The other two projects have no `architecture` block. That is optional. You can add one in the same
format ([guide §7](OWNER_CONTENT_GUIDE.md#7-featured-project-information)), but a planned project
should not present a design as built.

---

## 9. Technical articles

**Files:** metadata in `content/data/articles.yaml`, text in `content/articles/<slug>.md`. Shown on
`/writing` (the featured article first) and at `/writing/<slug>`.

**All three are drafts.** Drafts are labelled on the site but **built and publicly readable by address**,
so a draft cannot be kept "hidden" in a release.

- **Blocks release: yes.** Every draft must be published or removed, and **at least one published
  article is required**. Launching with none needs an application change.
- `pnpm content:release-check` rejects any draft.

| Article (`slug`)                      | Title                                             | Topics            | Links                                                                                       |
| ------------------------------------- | ------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------- |
| `utf8-boundary-failures`              | Debugging UTF‑8 Boundary Failures in Rust         | rust, debugging   | **Featured**; related: security-critical-sanitizer-testing                                  |
| `security-critical-sanitizer-testing` | Testing a Security-Critical Text Sanitizer        | testing, security | Project: ScriptBoard case study; related: utf8-boundary-failures, golden-regression-testing |
| `golden-regression-testing`           | When Regression Tests Preserve Incorrect Behavior | testing           | Related: security-critical-sanitizer-testing                                                |

### 9.1 What each article needs before publication

**`utf8-boundary-failures`** (7 items)

- [ ] `articles[0].summary` (`articles.yaml` line 32). 1–2 sentences, under 200 characters, shown on
      the `/writing` card and the article page.
- [ ] Six sections in `content/articles/utf8-boundary-failures.md`:
  - The problem (line 10)
  - Understanding UTF-8 byte boundaries (14)
  - Root cause investigation (18)
  - The correction (22): **needs an owner-approved code excerpt in a fenced code block**
  - Regression testing (26)
  - Lessons learned (30)
- [ ] Confirm the title matches what really happened, and that the failure was real.
- **Needs from you:** a real UTF‑8 boundary bug you investigated (in ScriptBoard or elsewhere), how it
  showed up, the evidence that pointed to the cause, the fix, and the test that now guards it.
- **Recommended length:** 900–1,500 words.

**`security-critical-sanitizer-testing`** (9 items)

- [ ] `articles[1].summary` (line 40).
- [ ] Eight sections in `content/articles/security-critical-sanitizer-testing.md`:
  - Security requirements (9)
  - Detection and redaction correctness (13)
  - Edge cases (17)
  - False-positive considerations (21)
  - Property-based testing (25)
  - Regression coverage (29)
  - Performance considerations (33)
  - Known limitations (37)
- [ ] Remove sections that do not apply. For example, if you do not use property-based testing, delete
      that section rather than describe it.
- **Needs from you:** how ScriptBoard's sanitizer is really tested. It overlaps with case study
  questions 13–15 and 20–23. Use synthetic credentials in every example. Every number needs evidence.
- **Recommended length:** 1,200–2,000 words.
- **Link:** `project: clipboard-security-sanitizer` puts a link to the ScriptBoard case study on the
  article. Keep it only if the article is about ScriptBoard.

**`golden-regression-testing`** (7 items)

- [ ] `articles[2].summary` (line 48).
- [ ] Six sections in `content/articles/golden-regression-testing.md`:
  - The purpose of golden testing (9)
  - Identifying an incorrect baseline (13)
  - Reviewing intentional output changes (17)
  - Separating corrections from regressions (21)
  - Approving a new baseline (25)
  - Lessons learned (29)
- **Needs from you:** a real case where an approved snapshot or golden output was itself wrong, how
  you noticed, and how you changed the review process.
- **Recommended length:** 800–1,400 words.

For a published article, also:

- [ ] Set `status: published` and `publishedOn: YYYY-MM-DD` (the real date) in its record.
- [ ] Check that every code excerpt is code you have run and may share. Click every link.

### 9.2 Safe procedures

**Complete and publish:** follow [Publish an article](OWNER_CONTENT_GUIDE.md#publish-an-article).
Change `status` only after every placeholder in both its record and its Markdown file is gone.

**Keep privately for later** (no draft can stay in the release):

1. Copy its record from `articles.yaml` and its `.md` file to a folder **outside the project** (for
   example your documents folder).
   - A folder inside the repository would still be public if the repository is public.
   - A copy outside `content/` but inside the project is not read by the site, but it is in Git.
2. Then remove it from the site with the procedure below.
3. To bring it back later, restore the record and file together, then publish.

**Remove** ([guide](OWNER_CONTENT_GUIDE.md#remove-an-unfinished-article)), in this order:

1. If it is the featured article (`utf8-boundary-failures`), move `isFeatured: true` to an article you
   keep. Exactly one must be featured.
2. Delete its record from `articles.yaml`.
3. Remove its slug from every other article's `relatedArticles`. If a list becomes empty, delete the
   field.

   | If you remove                         | Also edit `relatedArticles` in                           |
   | ------------------------------------- | -------------------------------------------------------- |
   | `utf8-boundary-failures`              | `security-critical-sanitizer-testing`                    |
   | `security-critical-sanitizer-testing` | `utf8-boundary-failures` and `golden-regression-testing` |
   | `golden-regression-testing`           | `security-critical-sanitizer-testing`                    |

4. Delete (or move out, as above) `content/articles/<slug>.md`. Validation fails while a file has no
   record.
5. Search `content/` for the slug and fix any links in case studies or other articles. Unused topics
   can be removed from `topics`.
6. Run `pnpm content:validate`.

Removing an article never breaks a project page. The project link runs from the article to the case
study, not the other way.

If you keep only one article, make it the featured one and delete its `relatedArticles`.

---

## 10. Résumé PDF

- [ ] **Decide:**
  - [ ] Add a PDF
  - [ ] Launch without one
- **File / field:** `profile.yaml` has **no `resumeFile` field** (the comment at lines 34–36 shows
  where it goes).
- **Now:** no download button; the résumé page says a PDF is not available.
- **On the site:** a download button on `/resume` and `/contact`.
- **Blocks release? No.**

To add one:

1. Export your résumé to PDF, for example `public/resume/vincent-servio-resume.pdf` (lowercase,
   hyphens). The folder `public/resume/` does not exist yet; create it.
2. Add `resumeFile: /resume/vincent-servio-resume.pdf` to `profile.yaml`.
3. Check:
   - [ ] It opens.
   - [ ] It matches the résumé page: same roles, dates and numbers. Resolve the inconsistencies in
         section 5 first, so the PDF and the site agree.
   - [ ] It contains no home address, private phone number or other details you do not want public.
   - [ ] Its document properties (author and similar metadata) are acceptable.

To remove it later, delete **both** the line and the file. The file alone stays downloadable.

Guide: [Résumé PDF](OWNER_CONTENT_GUIDE.md#résumé-pdf).

---

## 11. Final release verification

**Truth review** (the release check cannot judge these):

- [ ] Profile, headline, introduction, availability and role preferences (`profile.yaml`) are current.
- [ ] **Portrait** (`/images/portrait.webp`): it is an illustrated avatar. The guide asks for a real
      photograph and never a generated image. Confirm it is your own approved image, or replace it.
- [ ] Experience (`experience.yaml`) and skills (`skills.yaml`) are accurate. Fix the two
      inconsistencies in section 5.
- [ ] Each contact link (`socials.yaml`: GitHub, LinkedIn, email) opens the right destination while
      signed out.
- [ ] Technology logos: keep each judgement-call logo or move it to `icons` (Next.js, Tailwind CSS,
      Buildkite, Datadog; linked React, GraphQL, Node.js, Jest) ([TECHNOLOGY_LOGOS.md](design-v2/TECHNOLOGY_LOGOS.md)).
- [ ] Every published claim has a row in [CLAIMS_LEDGER.md](CLAIMS_LEDGER.md#ledger).

**Commands**, in order, from the project folder
([guide §14](OWNER_CONTENT_GUIDE.md#14-final-validation)):

- [ ] `pnpm content:validate`: exit 0.
- [ ] `pnpm content:release-check`: **exit 0**, with no placeholders and no drafts.
- [ ] Search `content/` for `PLACEHOLDER` (ignoring case), `TODO` and `TBC`. Only explanatory comments
      may remain.
- [ ] `pnpm build`, then `pnpm serve:export`. Read every page on desktop and on a phone-sized window,
      including each Overview tab, each case study, demonstration and article, `/resume` and
      `/contact`. Stop the server with Ctrl+C.
- [ ] `pnpm check`: exit 0. On Windows, the prefetch test is reported as an expected failure; that is
      normal.
- [ ] Optional: `pnpm test:e2e:browsers` (Firefox and WebKit).
- [ ] If anything changed, repeat the release check and build.

**Deployment** is a separate approval. Choose a host and domain, build on **Linux**, and follow
[DEPLOYMENT.md](DEPLOYMENT.md). A passing release check does not authorize deployment.

---

## Placeholder inventory (2026-12-14)

| Area                           | File                                                      | Placeholders | Section |
| ------------------------------ | --------------------------------------------------------- | ------------ | ------- |
| ScriptBoard architecture       | `content/data/projects.yaml` lines 121–130                | 9            | 8       |
| Project claim statuses         | `content/data/projects.yaml` lines 72, 146, 162           | 3            | 1, 6    |
| ScriptBoard case study         | `content/case-studies/clipboard-security-sanitizer.md`    | 9            | 2       |
| AI Resume Workspace case study | `content/case-studies/ai-resume-workspace.md`             | 5            | 7       |
| ResponseLab case study         | `content/case-studies/response-lab.md`                    | 4            | 7       |
| Demonstrations                 | `content/data/demos.yaml` lines 33, 37–39, 44, 50         | 6            | 4, 6    |
| Article summaries              | `content/data/articles.yaml` lines 32, 40, 48             | 3            | 9       |
| UTF‑8 article                  | `content/articles/utf8-boundary-failures.md`              | 6            | 9       |
| Sanitizer testing article      | `content/articles/security-critical-sanitizer-testing.md` | 8            | 9       |
| Golden testing article         | `content/articles/golden-regression-testing.md`           | 6            | 9       |
| **Total**                      |                                                           | **59**       |         |
| Draft articles                 | `content/data/articles.yaml`                              | **3**        | 9       |

**Not counted by the release check, but needed:**

- the metric and experience inconsistencies (section 5);
- the portrait decision;
- confirming App UI and Sanitizer in the running application;
- the demonstration title's old project name.

**Optional assets missing:**

- ScriptBoard screenshots (none);
- recordings (none; all three demonstrations are planned);
- the résumé PDF (none).

## Recommended completion order

1. **Decide the launch plan:** which supporting projects and articles you will keep. Everything you
   remove saves writing (sections 6 and 9).
2. **Resolve the facts:** the daily-users figure and the position dates (section 5). They affect the
   Overview, the résumé and the PDF.
3. **Use ScriptBoard end to end.** Confirm App UI and Sanitizer, and answer the ScriptBoard question
   worksheet (sections 1.2 and 2).
4. **Write the ScriptBoard case study** (section 2), then the **architecture** outline from the same
   answers (section 8).
5. **Review the ScriptBoard record** and set its `claimStatus` (sections 1.1 and 1.3).
6. **Capture the two screenshots** for App UI and Sanitizer (section 3).
7. **Write the demonstration texts** (section 4.1, plus 6.1 and 6.2 for the projects you keep).
8. **Finish at least one article.** `security-critical-sanitizer-testing` reuses the most of your
   ScriptBoard answers. Then remove or keep privately the drafts you will not publish (section 9).
9. **Complete or remove the supporting projects** and their case studies (sections 6 and 7).
10. **Optional:** the résumé PDF (section 10) and recordings (section 4.2).
11. **Final release verification** (section 11), then deployment approval.

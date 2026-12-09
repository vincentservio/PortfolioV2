# Owner content guide

This guide explains how to replace the placeholder content with your own and get the site ready for
release. You only edit YAML and Markdown files in `content/`, and add files to `public/`. You do not
need to change any React code.

Track your progress in [CONTENT_COMPLETION_CHECKLIST.md](CONTENT_COMPLETION_CHECKLIST.md). Every
unfinished field is listed in the [inventory](#inventory-of-unfinished-content) at the end.

**All examples in this guide are illustrative.** They show the format only. Never copy their names,
numbers or claims into your content.

## Current state

`pnpm content:release-check`, run on 2026-12-09, found **59 placeholders and 3 draft articles**. The
inventory and the class counts below were recorded on 2026-12-01 (119 placeholders), before your later
content edits; only the ScriptBoard case study section is current. Run the command for an exact list. It
exits with code 1, which is expected until the content is finished.

| Class        | Count | Meaning                                                                                                                                                                      |
| ------------ | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Required** | 16    | You must fill these in.                                                                                                                                                      |
| **Keep one** | 73    | Fill these in for everything you keep. You can remove extra records, skills or Markdown sections, but at least one must remain. [Removal rules](#what-you-can-remove) apply. |
| **Optional** | 30    | Fill these in, or delete the field, list item or record.                                                                                                                     |

The release check cannot judge whether your content is true. Text without a placeholder, such as
project names, summaries, technologies and article titles, also needs your review.

## Know this before you start

1. **You can finish your content without changing code or tests.** The tests no longer depend on
   placeholders, project names or record counts. If one fails after an edit, it may have found a real
   problem. See [Automated tests and your content](#automated-tests-and-your-content).
2. **A real portrait photo is required.** The site has no option to leave it out.
3. **You need at least one project, demonstration record, metric and published article.** A
   demonstration record can stay `planned`, so you do not need a recording.
4. **You choose what the Overview shows:** one or two jobs, and up to two projects besides the featured
   one. Your full history and all your projects still appear on other pages. See
   [Overview layout](#overview-layout).

## How to edit safely

**Back up `content/` first.** Git can only restore what has been committed (`git log --oneline` lists the
commits), and a local commit is not a backup if this computer fails. Copy the `content/` folder, and
`public/` once it exists, to somewhere outside the project.

Work on one file at a time, then run:

```sh
pnpm content:validate
```

Errors name the file and field. List positions start at 0, so `positions[0]` (or `positions.0`) is
the first job.

### YAML rules

| Rule                                                               | Illustrative example                |
| ------------------------------------------------------------------ | ----------------------------------- |
| Put quotes around text that contains `: ` (a colon and a space)    | `summary: "Backend: APIs"`          |
| Put quotes around text that contains a space and then `#`          | `label: "Ranked #1"`                |
| Put quotes around text that starts with `[`                        | `value: "[REDACTED]"`               |
| Put quotes around plain numbers and years used as text             | `value: "120"`, `completed: "2020"` |
| Do not quote `true` or `false`                                     | `hasAudio: true`                    |
| Indent with spaces, not tabs, and match the lines around your edit |                                     |
| Use the existing field names; unknown names are rejected           |                                     |

**Watch for ` #`.** In unquoted text, YAML treats everything after it as a comment. The rest of your
text disappears, and validation still passes.

Remove the whole marker, from `[PLACEHOLDER:` to `]`. Some values have two. To leave out an optional
field, delete its line and any lines indented under it. Do not leave it empty.

### What you can remove

| Content                    | Minimum to keep                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| Jobs (`positions`)         | 1, plus 1 or 2 job ids in `overview`                                                        |
| Skill groups               | 1, each with at least 1 skill, plus at least 1 skill in `overview`                          |
| Metrics                    | 1 (maximum 4)                                                                               |
| Projects                   | 1; exactly one has `isFeatured: true`; each needs a case study. `overview` lists 0–2 others |
| Demonstrations             | 1; it can be `planned`, and must belong to an existing project                              |
| Articles                   | 1; exactly one has `isFeatured: true`; all must be published before release                 |
| Case study or article body | At least one `##` section (the tests rely on this). Delete the file with its record         |
| Contact links              | 0 allowed, but at least one genuine way to contact you is needed for a useful site          |
| Education, certifications  | 0; write `education: []` or `certifications: []` to hide the section                        |

The navigation always includes Overview, Case Studies, Demos, Writing and Résumé. You can change
labels and order in `content/copy/navigation.yaml`, but you cannot remove an item.

### Where shared information appears

| Information                              | Source             | Shown on                                                                                     |
| ---------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------- |
| Name                                     | `profile.yaml`     | Header, footer, résumé, and the header's initials mark                                       |
| Professional title                       | `profile.yaml`     | Header                                                                                       |
| Headline, portrait, philosophy           | `profile.yaml`     | Overview                                                                                     |
| Introduction                             | `profile.yaml`     | Overview, résumé                                                                             |
| Availability                             | `profile.yaml`     | Overview, résumé, contact                                                                    |
| Role preferences                         | `profile.yaml`     | Contact                                                                                      |
| Résumé PDF                               | `profile.yaml`     | Résumé, contact                                                                              |
| Contact links                            | `socials.yaml`     | Footer, contact                                                                              |
| Job title, employer, dates               | `experience.yaml`  | Résumé; Overview if listed in `overview`                                                     |
| Job summary                              | `experience.yaml`  | Overview only, if listed in `overview`                                                       |
| Total experience                         | `experience.yaml`  | Overview only                                                                                |
| Job description, achievements and others | `experience.yaml`  | Résumé only                                                                                  |
| Skills                                   | `skills.yaml`      | Résumé (`groups`), Overview Core Skills (`overview`, `logos`)                                |
| Project name and summary                 | `projects.yaml`    | Case studies, résumé; Overview if featured or listed in `overview`; demos also show the name |
| Metrics                                  | `metrics.yaml`     | Overview; also the case study named in `project`                                             |
| Name in browser tabs                     | `copy/common.yaml` | Browser tabs and search results; **edit this separately**                                    |

Paths in this table are in `content/data/`, except `content/copy/common.yaml`.

### Overview layout

The whole Overview must fit without scrolling at 2560×1440, 1920×1080, 1680×1050, 1600×900, 1536×864
and 1440×900. There are no character limits, because what fits depends on all the cards together.

These fields take up space on the Overview:

- **Header:** `name` and `professionalTitle`.
- **Profile:** `headline`, `introduction` and `availability.label`. The two hero buttons ("Explore my
  work" and "View résumé") come from `content/copy/overview.yaml`; GitHub appears in the footer and on the
  contact page.
- **Experience:** each selected job's `role`, `organization`, dates and `summary`, plus
  `totalExperience`.
- **Metrics:** each metric's `value`, `label` and verified label.
- **Core Skills:** the number and length of skills in `overview` (logos do not add height; long lists add rows).
- **Projects:** the featured and selected projects' names, summaries and technologies, plus the
  featured `illustration`.
- **Philosophy:** `engineeringPhilosophy`.
- **Interface copy:** headings, labels and buttons in `content/copy/overview.yaml` and
  `content/copy/projects.yaml`.

To keep it compact:

- Write a one-sentence headline, and lead the introduction with your main strength.
- Keep each job `summary` to one point. Put detail in `description` and `achievements`.
- Put only your most important skills in `overview`. List the rest in `groups`.
- Keep project summaries short. Put detail in the case study.

A portrait photo is cropped to the frame (a landscape shape on desktop), so it never makes the Overview taller.
A verified metric shows a small check badge beside its value; the "Verified evidence" label is its tooltip and
its screen-reader name. Long text can still make the Overview too tall. If so, its tests fail: shorten the
text, not the tests.

**Choose the jobs:** the `overview` list in `experience.yaml` holds one or two job ids. They appear in
the order you list them. The résumé always shows every job, so adding an earlier one does not change
the Overview.

**Choose the projects:** the `overview` list in `projects.yaml` holds up to two project slugs, shown in
the order you list them. The featured project always appears, so do not list it. Every project stays
in the case studies catalog, which the Overview links to.

Both lists must name existing records, with no repeats. Do not copy a record to show it on the
Overview. The bottom row always fills its width:

| Projects in `overview` | Row under the featured project on desktop      |
| ---------------------- | ---------------------------------------------- |
| 2                      | Three equal cards: two projects and philosophy |
| 1                      | Two equal cards: the project and philosophy    |
| 0 (`overview: []`)     | The philosophy card across the full width      |

The "Explore my work" button and the Case Studies menu item lead to every project.

## 1. Professional identity and profile

**Edit:** `content/data/profile.yaml`

| Field                                | Required? | Format                                                              |
| ------------------------------------ | --------- | ------------------------------------------------------------------- |
| `name`                               | Yes       | Text                                                                |
| `professionalTitle`                  | Yes       | Text; a title you can truthfully use                                |
| `headline`                           | Yes       | Text, ideally one sentence                                          |
| `headlineHighlight`                  | No        | A few words copied exactly from `headline`, shown in cyan           |
| `introduction`                       | Yes       | Text                                                                |
| `availability.isOpenToOpportunities` | Yes       | `true` or `false`; controls the status color. Already set to `true` |
| `availability.label`                 | Yes       | Text; must agree with the setting above                             |
| `portrait.src`, `portrait.alt`       | Yes       | See [Portrait](#portrait)                                           |
| `engineeringPhilosophy`              | Yes       | Text                                                                |
| `rolePreferences`                    | No        | List of text with no repeats; delete it if you do not need it       |
| `resumeFile`                         | No        | See [Résumé PDF](#résumé-pdf)                                       |

The current `isOpenToOpportunities: true` is not marked as a placeholder. Confirm that it is correct.

**Headline highlight (optional).** `headlineHighlight` shows a few words of your headline in the accent color,
as in the approved design. Copy the words exactly from `headline`, including capital letters; plain text only,
never HTML. If they do not appear in the headline, `pnpm content:validate` names the problem. Leave it out to
show the headline in one color. Screen readers always read the whole sentence. Add it only once the headline is
real.

Illustrative example:

```yaml
headline: I build dependable software that stays understandable as it grows.
headlineHighlight: understandable
availability:
  isOpenToOpportunities: false
  label: Not currently looking
rolePreferences:
  - Example role
```

**Check:** `pnpm content:validate`

## 2. Site metadata

**Edit:** `metadata` in `content/copy/common.yaml`. This text appears in browser tabs and search
results. It does not update when you change your profile.

All three fields are required text:

- `title`: the Overview title. Replace both placeholders.
- `titleTemplate`: the title pattern for other pages. Keep `%s`, which becomes the page name.
- `description`: one sentence about the site.

Illustrative example:

```yaml
metadata:
  title: Example Name — Example Title
  titleTemplate: "%s — Example Name"
  description: An example sentence describing the site.
```

**Check:** `pnpm content:validate`

### Interface text

The other text in `content/copy/` has no placeholders, but some of it makes claims about the site.
Read it all and edit anything that is not true. `preview.yaml` is for development only and is never
published. Check these in particular:

- `demos.yaml`, `catalog`: neutral wording for both planned and available recordings. Each card
  shows its own status, so keep the wording accurate for both.
- `projects.yaml`, `catalog.description`: describes what the case studies cover.
- `projects.yaml`, `caseStudy.mediaPlaceholder`: appears on every case study without an
  `illustration`, even when that project has a recording. It mentions only screenshots.
- `writing.yaml`, `catalog.description`: describes what the articles cover.
- `overview.yaml`, `philosophy.action`: promises more about your approach and links to Writing.
- The small section labels above each page title (REVAMP_03): `projects.yaml` `catalog.eyebrow` and
  `caseStudy.eyebrow`, `demos.yaml` `catalog.eyebrow` and `detail.eyebrow`, `writing.yaml` `catalog.eyebrow` and
  `article.eyebrow`, `contact.yaml` `eyebrow`; the résumé uses its `title`. The side panels are titled by
  `caseStudy.detailsTitle`, `detail.detailsTitle` and `article.detailsTitle`.

## 3. Contact destinations

**Edit:** `links` in `content/data/socials.yaml`

Each link requires an `id`, a `label` and an `href`:

- `id`: lowercase letters, numbers and hyphens. Each must be unique, although validation does not
  check this. Keep `github` for GitHub, because the Overview button depends on it.
- `label`: the text visitors see.
- `href`: a full `https://` address, or `mailto:` followed by one email address. Addresses containing
  a username or password are rejected.

You can delete any link you do not want. The schema also allows `links: []`, but then the contact
page has no contact details. Only publish an email address you are happy to make public.

Illustrative example:

```yaml
- id: email
  label: Email
  href: mailto:name@example.com
```

**Check:** `pnpm content:validate`. It checks the format only. Open every link yourself, and send a
test message to your email address.

## 4. Work experience

**Edit:** `content/data/experience.yaml`. List your most recent job first. The site keeps your order.

| Field                        | Required?     | Format                                                    |
| ---------------------------- | ------------- | --------------------------------------------------------- |
| `overview`                   | Yes           | One or two job ids with no repeats                        |
| `totalExperience`            | No            | Text. Make sure it agrees with your dates                 |
| `id`                         | Yes, each job | Unique; lowercase letters, numbers and hyphens            |
| `role`, `organization`       | Yes, each job | Text                                                      |
| `start`                      | Yes, each job | `YYYY-MM`                                                 |
| `end`                        | Yes, each job | `YYYY-MM` or `present`; not before `start`                |
| `summary`                    | Yes, each job | Text, ideally one line; shown on the Overview if selected |
| `location`, `employmentType` | No            | Text; résumé only                                         |
| `description`                | No            | Text; résumé only                                         |
| `achievements`               | No            | List of text with no repeats; résumé only                 |
| `technologies`               | No            | List of text with no repeats; résumé only                 |

Use your exact job titles and dates. Only list achievements you can support and are allowed to
share. They have no `claimStatus`, so your own review is the only check. If you have just one job to
list, delete the second position **and** remove its id from `overview`.

**To change which jobs the Overview shows,** edit only `overview`. Keep your full history in
`positions`. If you change a job's `id`, change it in `overview` too.

Illustrative example of a complete file. The résumé shows both jobs; the Overview shows one:

```yaml
overview:
  - example-company
positions:
  - id: example-company
    role: Example role
    organization: Example Company
    start: 2000-01
    end: present
    summary: One line about the role.
    achievements:
      - An achievement you can support.
  - id: earlier-company
    role: Earlier example role
    organization: Earlier Example Company
    start: 1998-03
    end: 1999-12
    summary: One line about the earlier role.
```

**Check:** `pnpm content:validate`

## 5. Technical skills

**Edit:** `content/data/skills.yaml`

- `groups` (required): every skill shown on the résumé. Each group needs a unique `id`, a `label` and
  at least one skill. Each skill can appear in only one group.
- `overview` (required): the skills to show on the Overview. Each must match a name in `groups`
  exactly, including capital letters, with no repeats.

There are no optional fields inside a group, but you can add, rename, reorder or remove whole groups.
When you rename or remove a skill, update both lists (and `logos`, if you use it). Only list technologies you
really use.

### Technology logos (optional)

The Overview's Core Skills card can show a technology's logo beside its name. A skill without a logo is shown as
text, which is always fine. No logo files are included yet, because the skills are still placeholders and each
brand has its own rules (below).

1. **Check the brand's rules first.** A free icon collection licenses the drawing, not the trademark. Read the
   brand's guideline page, linked for common technologies in
   [`design-v2/TECHNOLOGY_LOGOS.md`](design-v2/TECHNOLOGY_LOGOS.md), and follow it: some require an
   attribution statement on the site, some forbid recoloring, and some (React, Docker) do not grant logo use
   without permission. If in doubt, leave the skill text-only.
2. **Get the SVG from a trusted source**: the brand's own media kit, or [Simple Icons](https://simpleicons.org/)
   (CC0, but check each icon's license in its data; Rust's is CC BY-SA 4.0). Never use a website favicon.
3. **Make it readable on the dark background**: use the brand's light or dark-background variant, or the brand
   color as `fill` on the `<svg>` element (white for a black mark) if the brand allows it.
4. **Save it** as `public/images/technologies/<name>.svg`, with a lowercase, hyphenated name such as
   `typescript.svg`. It must be a plain, static SVG under 32 KB: no scripts, event handlers, embedded images,
   links or references to other files. The check rejects anything else and says why.
5. **Add it in `content/data/skills.yaml`**, keyed by the exact skill name:

   ```yaml
   logos:
     TypeScript: typescript
   ```

6. **Record it** in `docs/design-v2/TECHNOLOGY_LOGOS.md` (source URL, license, required attribution), and add any
   required attribution statement to the site before release.

The logo is decorative: the skill name beside it is what screen readers announce.

Illustrative example:

```yaml
groups:
  - id: example-group
    label: Example group
    skills:
      - Example skill
overview:
  - Example skill
```

**Check:** `pnpm content:validate`

## 6. Education and qualifications

**Edit:** `content/data/qualifications.yaml`. Both lists must be present, but either can be empty.

| List             | Required for each entry              | Optional                   |
| ---------------- | ------------------------------------ | -------------------------- |
| `education`      | `id`, `qualification`, `institution` | `completed`, `description` |
| `certifications` | `id`, `name`, `issuer`               | `issued`, `credentialUrl`  |

Use a unique `id` with lowercase letters, numbers and hyphens. Validation does not check that it is
unique. Write dates as `YYYY-MM` or a quoted year, such as `"2020"`. `credentialUrl` must start with
`https://`.

If you have nothing to list, use `education: []` or `certifications: []`. Never list unfinished study
as completed.

Illustrative example:

```yaml
education:
  - id: example-education
    qualification: Example qualification
    institution: Example Institution
    completed: "2000"
certifications: []
```

**Check:** `pnpm content:validate`

## 7. Featured project information

**Edit:** `content/data/projects.yaml`

The names, summaries, statuses, technologies, categories and illustration came from the design
reference. **You have not confirmed them yet**, even though most are not marked as placeholders.
Check every field, not just the placeholders.

| Field                         | Required? | Format                                                                                                                                           |
| ----------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slug`                        | Yes       | Unique; lowercase letters, numbers and hyphens. Used in the page address                                                                         |
| `name`, `summary`             | Yes       | Text                                                                                                                                             |
| `status`                      | Yes       | `planned`, `inDevelopment` or `completed`                                                                                                        |
| `icon`                        | No        | Shown beside the name on the Overview card: `shield`, `layers`, `laptop`, `gauge`, `workflow`, `document`, `terminal`, `database` or `assistant` |
| `technologies`                | Yes       | List of text with no repeats; use `[]` to show none                                                                                              |
| `categories`                  | Yes       | At least one `id` from the `categories` list at the top of the file                                                                              |
| `claimStatus`                 | Yes       | See [Engineering metrics and evidence](#8-engineering-metrics-and-evidence)                                                                      |
| `isFeatured`                  | No        | `true` on exactly one project; leave it out of the others                                                                                        |
| `repositoryUrl`               | No        | A public `https://` repository                                                                                                                   |
| `illustration`                | No        | If used, every field is required; see below                                                                                                      |
| `showcase`                    | No        | Up to four feature previews on the featured card; see [Feature previews](#feature-previews-showcase)                                             |
| `architecture`                | No        | If used, a `caption` and at least two stages with unique names and descriptions                                                                  |
| `evidenceUrl`, `evidenceNote` | No        | Supporting evidence; one is required for `verified`                                                                                              |

- **Categories:** each entry at the top of the file needs a unique `id` and a `label`. Add a category
  there before using it. Only categories in use appear as filters.
- **Featured project:** to feature another project, move `isFeatured: true` to it. If its slug is in
  `overview`, remove it there. You can add the previous featured project instead. An illustration and
  a demonstration are both optional.
- **Supporting projects:** `overview`, near the top of the file, lists up to two other slugs to show on
  the Overview. Use `overview: []` for none. See [Overview layout](#overview-layout).
- **Repository:** check for secrets, private code and personal data, including in the history, before
  you link to it.
- **Illustration:** `windowTitle`, `inputLabel`, `input`, `outputSummary`, `output` and `caption` are
  required. `input` and `output` each need at least one `key` and `value`. It is drawn from text, not
  a screenshot. Use synthetic values, keep the caption that says so, and make sure it matches what
  the project really does.
- **Architecture:** replace every draft stage with the real design, or delete `architecture`.
- **Metrics:** set `project` on each related metric in `metrics.yaml` (section 8).
- **Demonstration:** set `project` on its record in `demos.yaml` (section 11). If a project has
  several, its links use the first one.

Illustrative example of an architecture outline:

```yaml
architecture:
  caption: Example caption
  stages:
    - name: Example stage one
      description: What this stage does.
    - name: Example stage two
      description: What this stage does.
```

### Feature previews (`showcase`)

The featured project's card can show a row of feature previews beside its text: one screenshot and a
one-line description at a time, chosen with small tabs. You configure them in `projects.yaml`; you
never edit React code. Any project can have a `showcase`, but only the featured project's card shows it.

Each entry in `showcase` is one preview:

| Field          | Required? | Format                                                                                                    |
| -------------- | --------- | --------------------------------------------------------------------------------------------------------- |
| `id`           | Yes       | Unique within the project; lowercase letters, numbers and hyphens                                         |
| `label`        | Yes       | The tab's text, at most 16 characters, such as `App UI` or `Sanitizer`                                    |
| `description`  | Yes       | One short sentence shown under the screenshot, at most 120 characters                                     |
| `availability` | Yes       | `confirmed` or `unconfirmed` (see below)                                                                  |
| `image`        | No        | `src` and `alt`; see [Screenshots](#screenshots)                                                          |
| `demo`         | No        | The `slug` of a demonstration of **this** project in `demos.yaml`; once it is `available`, a link appears |

A project can have **up to four** previews. With two or more confirmed previews the card shows tabs. With
one, it shows that preview without tabs. With none, the card shows the project's `illustration` if it has
one, or no visual.

**Availability is your confirmation, not a status label.**

- `confirmed`: you have checked that this feature exists and works in the application today. Only
  confirmed previews are published.
- `unconfirmed`: the preview is configured but held back. It never appears on any page, so you can prepare
  it before the feature is finished. The description is still validated.

Before you set `confirmed`, open the application and use the feature end to end. A screenshot alone does
not confirm a feature, and neither do documentation or plans.

Illustrative example:

```yaml
showcase:
  - id: example-feature
    label: Example
    description: One sentence on what the screenshot shows.
    availability: confirmed
    image:
      src: /images/projects/example-project/example-feature.webp
      alt: What the screenshot shows, in words
    demo: example-project-walkthrough
```

**To add a preview**, add an entry. **To remove one**, delete its entry (and its screenshot from `public/`
if nothing else uses it). **To reorder**, move the entries: the first confirmed preview is selected when
the page opens.

#### Screenshots

Put each project's screenshots in its own folder: `public/images/projects/<folder>/<file>`. The folder and
file names are lowercase words joined by single hyphens; the extension is `.webp`, `.png`, `.jpg` or
`.jpeg`. In YAML, leave `public` out: `/images/projects/<folder>/<file>`.

| Recommendation | Value                                                                             |
| -------------- | --------------------------------------------------------------------------------- |
| Format         | WebP (smallest); PNG if text looks soft                                           |
| Shape          | 16:9                                                                              |
| Size           | 1600 × 900 pixels; at least 1280 × 720                                            |
| File size      | Under 300 KB where possible                                                       |
| Content        | The real application window only, no desktop, no added frames, shadows or effects |

Other shapes are shown whole, never cropped or stretched, with dark space around them. The frame's size
depends on the window size, not on the image, so the card never changes height.

Before adding a screenshot, check every pixel for real credentials, personal data, private clipboard
entries, notifications and unrelated apps. Use synthetic content only. See
[Optional public assets](#13-optional-public-assets) for what publishing a file means.

`alt` describes what the screenshot shows (for example, the window and the state it is in), not the file.

A configured screenshot shows a small **View larger** label (`showcase.expandLabel` in `copy/projects.yaml`).
Choosing the screenshot, with the mouse or Enter, opens it in a large window over the page, uncropped; Escape
or the close button returns to it. The frame on the card stays small, so capture screenshots whose text is
readable at full size. A preview without a screenshot never offers this.

Until `image` is set, the preview shows a frame with the text from `showcase.mediaPlaceholder` in
`copy/projects.yaml`. **To replace a placeholder**, add the file, then add `image` with its `src` and `alt`.

Validation fails, and so does the build, when a configured `src` does not exist in `public/`, a path breaks
the folder or name rules, or `demo` names an unknown demonstration or one of another project.

#### Recordings

A preview can point at a demonstration with `demo`. The recording itself is configured in `demos.yaml`
([section 11](#11-demonstration-records)). The preview links to it only once that demonstration is
`available`; a planned one shows no link.

**Check:** `pnpm content:validate`, then `pnpm build`, then open the Overview and choose every tab.

### Choose an honest status

| Status          | Use it when                                      | In the case study                                          |
| --------------- | ------------------------------------------------ | ---------------------------------------------------------- |
| `completed`     | The scope you describe is built and working      | Describe what exists, and list its limits                  |
| `inDevelopment` | Some parts work and others are unfinished        | Put finished and planned work in separate sections         |
| `planned`       | It is an idea or a design and has not been built | Describe the plan and open questions. Do not claim results |

The featured project's card does **not** show its status, although its case study does. If the project
is unfinished, say so in its `summary`, so that visitors do not assume it is complete. The current
summary describes what the tool does as if it already works. Confirm that, or rewrite it.

**Check:** `pnpm content:validate`

## 8. Engineering metrics and evidence

**Edit:** `content/data/metrics.yaml`. You need one to four metrics.

| Field                         | Required? | Format                                                         |
| ----------------------------- | --------- | -------------------------------------------------------------- |
| `id`                          | Yes       | Unique (not checked); lowercase letters, numbers and hyphens   |
| `icon`                        | Yes       | `tests`, `scale`, `speed`, `coverage` or `quality`             |
| `value`                       | Yes       | Text; put quotes around a plain number                         |
| `label`                       | Yes       | Text saying exactly what was measured                          |
| `claimStatus`                 | Yes       | See below                                                      |
| `project`                     | No        | A project `slug`; adds the metric to that project's case study |
| `evidenceUrl`, `evidenceNote` | No        | One is required for `verified`                                 |

You need at least one real metric, but you do not need to use the four current ones. Delete any you
cannot measure and support. Never estimate a number to fill a space.

### Claim status

Metrics and projects use the same three statuses:

| Status        | Meaning                                       | Allowed at release?                          |
| ------------- | --------------------------------------------- | -------------------------------------------- |
| `placeholder` | Not confirmed                                 | No                                           |
| `reported`    | You state that it is true                     | Yes                                          |
| `verified`    | You have checked it against specific evidence | Yes, with an `evidenceUrl` or `evidenceNote` |

- **For projects,** the status covers the whole record: name, summary, status, technologies,
  categories, illustration and architecture. Changing `placeholder` removes the “Draft” badge from
  the case study. Projects never show a verified label.
- **For metrics,** `verified` adds the “Verified evidence” label. It becomes a link if you set
  `evidenceUrl`. A `reported` metric shows neither the label nor the link.
- **`evidenceUrl`** must be a public `https://` page. Validation would also accept a `mailto:`
  address, but do not use one as evidence.
- **`evidenceNote`** says where private evidence is kept. The site never shows it, but **it is stored
  in the repository**. Anyone who can see the repository can read it, including its history. Never
  put secrets, confidential details or private links in it. Use a specific phrase, because the
  privacy test searches the whole exported site for that exact text. A note such as “CI” could match
  unrelated text and fail the test.

**Verification is your responsibility.** An evidence link does not prove that a claim is correct.
Validation only checks that the evidence field is filled in. It never opens the link or compares the
evidence with your claim. Use `reported` if you have not checked the evidence yourself. You never need
to publish confidential code or private evidence.

Illustrative example of a claim that is not verified:

```yaml
- id: example-metric
  icon: tests
  value: "0"
  label: Example measurement
  project: example-project
  claimStatus: reported
```

### Before you confirm a claim

Compare each claim with the project as it is now:

- [ ] **Test counts:** run the current test suite. Record the date, version and exact count. Count
      only passing tests. Keep generated property-test cases separate from test functions.
- [ ] **Coverage:** record the tool, the type of coverage and what was included.
- [ ] **Benchmarks:** record the hardware, data, build settings, number of runs and statistic, such
      as p95. Repeat the benchmark, and make sure the label does not claim more than you measured.
- [ ] **Technical claims:** find the code or test that supports each claim. Remove words such as
      “all”, “secure” or “guaranteed” unless the evidence supports them.
- [ ] **Technologies:** confirm that each one is used in the current project.
- [ ] **Project status:** compare it with what works today, not with your plans.
- [ ] **Evidence:** open each link while signed out. Check that it supports the exact claim and
      reveals nothing private.
- [ ] **Ledger:** record every published claim in [CLAIMS_LEDGER.md](CLAIMS_LEDGER.md). This file is
      in the repository too, so never add confidential details.
- [ ] **Changes:** check each claim again whenever the project or its evidence changes.

**Check:** `pnpm content:validate`

## 9. Featured project case study

**Edit:** `content/case-studies/clipboard-security-sanitizer.md`. If you feature another project, use
the file that matches its slug.

Each project needs one case study at `content/case-studies/<slug>.md`. The schema does not require
particular sections. Keep at least one `##` section, and remove any that do not apply. Replace each
placeholder with real content.

These rules apply to case studies and articles:

- Start each section with `##`. Keep headings unique and in plain text. They become the page's table
  of contents. Use `###` for smaller headings, and never use a single `#`.
- Links can be `#section`, `/internal/path`, `https://…` or `mailto:…`. Validation checks their
  format, not whether an internal page or section exists. Click each one.
- Put code between lines of three backticks, with the language after the first three.
- Images and Markdown tables are not supported. HTML is not shown. Use lists instead of tables.
- Do not put private notes in comments. They remain in the repository.
- Keep the `]` at the end of each placeholder until you replace it. The release check finds
  placeholders that continue onto the next line, and those inside comments. It reports the line where
  each one starts, but **it can miss a marker whose closing `]` is missing.**
- In code, `[placeholder` also counts as a marker, even when the closing `]` is on a later line. Use
  another name in code examples. Other text in brackets is fine, on one line or several.

Illustrative example:

````markdown
## Example section

A short paragraph with a [link](https://example.com/).

```text
Example code
```
````

Only include results you can support. Add limitations, and clearly label planned work. Numbers in the
text have no `claimStatus`, so check them using the list in section 8.

**Check:** `pnpm content:validate`

## 10. Additional projects

Edit the other two projects in the same way:

| Project               | Record in `projects.yaml` | Case study                                    |
| --------------------- | ------------------------- | --------------------------------------------- |
| `ai-resume-workspace` | `projects[1]`             | `content/case-studies/ai-resume-workspace.md` |
| `response-lab`        | `projects[2]`             | `content/case-studies/response-lab.md`        |

The required and optional fields are the same as in section 7. To add a project, create its record and
a case study with the same slug. It then appears in the catalog and résumé. To show it on the Overview
too, add its slug to `overview`, which holds at most two. Illustrative example:

```yaml
- slug: example-project
  name: Example project
  summary: What the project does today.
  status: planned
  technologies: []
  categories: [testing]
  claimStatus: placeholder
```

### Remove an unfinished project

Publishing an honest `planned` project is also allowed, so you do not have to remove it. To remove one:

1. Back up your content.
2. If the project is featured, move `isFeatured: true` to another project.
3. Delete the project's record from `projects.yaml`, and remove its slug from `overview` in the same
   file. Also remove the newly featured project from `overview` if it is there. You can choose another
   project, or use `overview: []` if none remain.
4. Delete its demonstration from `demos.yaml`, or assign it to another project that the recording
   really shows. At least one demonstration must remain.
5. In `metrics.yaml`, delete its metrics, or delete their `project` line if they are still true
   without it. At least one metric must remain.
6. In `articles.yaml`, delete any `project` line that names it.
7. Search all of `content/` for its slug and name. Update links and mentions, and check `copy/` for
   statements that are no longer true.
8. Delete `content/case-studies/<slug>.md`, or move it outside `content/` to keep it. Otherwise,
   validation fails and names the file.
9. Delete its media from `public/` if nothing else uses it. Update `CLAIMS_LEDGER.md`.
10. Remove any categories you no longer need. This is optional.
11. Run `pnpm content:validate`.
12. Check the [Overview layout](#overview-layout).

These are the references to the current projects:

| Project                        | Demonstration                              | Metrics  | Articles                                          |
| ------------------------------ | ------------------------------------------ | -------- | ------------------------------------------------- |
| `clipboard-security-sanitizer` | `clipboard-security-sanitizer-walkthrough` | All four | `security-critical-sanitizer-testing` (`project`) |
| `ai-resume-workspace`          | `ai-resume-workspace-overview`             | None     | None                                              |
| `response-lab`                 | `response-lab-overview`                    | None     | None                                              |

The `overview` list in `projects.yaml` currently names `ai-resume-workspace` and `response-lab`.

To change a slug, update it in all these places, including `overview`, and rename the case study file.
The file name must match the slug exactly, in lowercase. Links to the old
address will stop working.

**Check:** `pnpm content:validate`

## 11. Demonstration records

**Edit:** `content/data/demos.yaml`

| Field          | Required?              | Format                                                                 |
| -------------- | ---------------------- | ---------------------------------------------------------------------- |
| `slug`         | Yes                    | Unique; lowercase letters, numbers and hyphens                         |
| `project`      | Yes                    | The slug of an existing project                                        |
| `title`        | Yes                    | Text. Titles are not marked as placeholders, so review them            |
| `summary`      | Yes                    | Text                                                                   |
| `availability` | Yes                    | `planned` or `available`                                               |
| `media`        | Only for `available`   | A [video or GIF](#13-optional-public-assets); not allowed if `planned` |
| `walkthrough`  | No                     | List of steps with no repeats                                          |
| `transcript`   | For some silent videos | Text; see [Captions](#captions)                                        |
| `recordedOn`   | No                     | The real date as `YYYY-MM-DD`; not allowed if `planned`                |

**You do not need a recording to launch.** A `planned` record can be published with an honest
summary. The page says that the recording has not been made and does not show a player. Make sure the
summary and any walkthrough steps describe a plan, not something that already exists.

To remove a demonstration, delete its record and any media that nothing else uses. At least one must
remain. Links from its project are removed automatically.

The comments at the top of `demos.yaml` summarize the current video and captions rules. See
[Video](#video) and [Captions](#captions) for details.

Illustrative example of a planned demonstration:

```yaml
- slug: example-demo
  project: example-project
  title: Example demonstration
  summary: A planned recording of the example workflow.
  availability: planned
```

**Check:** `pnpm content:validate`

## 12. Technical articles

**Edit:** the article's record in `content/data/articles.yaml`, and its text in
`content/articles/<slug>.md`. Follow the Markdown rules in section 9.

| Field             | Required?              | Format                                                                |
| ----------------- | ---------------------- | --------------------------------------------------------------------- |
| `slug`            | Yes                    | Unique; lowercase letters, numbers and hyphens; matches the file name |
| `title`           | Yes                    | Text. Titles are not marked as placeholders, so review them           |
| `summary`         | Yes                    | Text                                                                  |
| `topics`          | Yes                    | At least one `id` from the `topics` list at the top of the file       |
| `status`          | Yes                    | `draft` or `published`                                                |
| `isFeatured`      | On exactly one article | `true`; leave it out of the others                                    |
| `project`         | No                     | A project slug; adds a link to its case study                         |
| `relatedArticles` | No                     | A list of slugs of other articles                                     |
| `publishedOn`     | Only for `published`   | The real date as `YYYY-MM-DD`                                         |
| `updatedOn`       | No; `published` only   | `YYYY-MM-DD`; not before `publishedOn`                                |

Each topic needs a unique `id` and a `label`. Add a topic to the list before using it.

### Publish an article

1. Review the title, summary and topics. Change the title if it does not match what really happened.
2. Replace every placeholder with findings from your own work.
3. Add only code that you have run and are allowed to share. Replace real credentials and private
   data with synthetic values.
4. Check every technical claim and number. Click every link.
5. Add `project` or `relatedArticles` if they are useful.
6. Change `status` to `published`, and set `publishedOn` to the real publication date. If that date
   changes, update it before release.
7. Run `pnpm content:validate`, then preview the article.

Illustrative example of a published article:

```yaml
- slug: example-article
  title: Example article
  summary: What the article explains.
  topics: [testing]
  status: published
  isFeatured: true
  publishedOn: 2000-01-01
```

### Drafts

**The release check rejects every draft.** A draft cannot be hidden: each one is included in the built
site, where anyone with its address can read it. Before release, publish or remove every draft.

### Remove an unfinished article

**You must keep at least one article and publish it before release.** If you remove all three current
articles, you need to add a finished one. Launching without any articles needs an application change.

1. Back up your content. If you want to finish the article later, keep a copy of its record and text
   outside the project.
2. If the article is featured, move `isFeatured: true` to one you are keeping.
3. Delete its record from `articles.yaml`.
4. Remove its slug from every other article's `relatedArticles`. If a list becomes empty, delete the
   field.
5. Delete `content/articles/<slug>.md`, or move it outside `content/` to keep it. Otherwise,
   validation fails and names the file. Create a new article's record and file together.
6. Search `content/` for its slug, and update any links. Update `CLAIMS_LEDGER.md` if needed. You can
   also remove topics you no longer use.
7. Run `pnpm content:validate`.

These are the references between the current articles:

| If you remove                         | Move `isFeatured`? | Remove its slug from `relatedArticles` in             |
| ------------------------------------- | ------------------ | ----------------------------------------------------- |
| `utf8-boundary-failures`              | **Yes**            | `security-critical-sanitizer-testing`                 |
| `security-critical-sanitizer-testing` | No                 | `utf8-boundary-failures`, `golden-regression-testing` |
| `golden-regression-testing`           | No                 | `security-critical-sanitizer-testing`                 |

If you keep only one article, feature it and delete its `relatedArticles`.

**Check:** `pnpm content:validate`. After all your articles are finished, also run
`pnpm content:release-check`.

## 13. Optional public assets

**Only the portrait is required.** The résumé PDF, recordings, posters and GIFs are optional. Captions
are required for some videos.

The `public/` folder is in the project's main folder, next to `content/`; it already holds the portrait.
In YAML, leave `public` out of the path: `public/images/example.jpg` becomes `/images/example.jpg`.

**Everything in `public/` can be downloaded by anyone who has or guesses its address**, even if no
page links to it. This includes unused files and files hidden in subfolders. Before adding a file:

- Remove private information and hidden details, such as a photo's location or a PDF's author.
- Check every frame, the audio and the captions of recordings for real credentials, personal data,
  notifications and private code.
- Make sure you have permission to publish it. Do not keep source files, drafts or backups there.

Only publish real assets. Never use a generated portrait or present a mock-up as a real recording.
Deleting a file later does not remove copies that other people have saved, or versions in Git history.

| Asset              | Location                           | Accepted formats                 | Set in                                    |
| ------------------ | ---------------------------------- | -------------------------------- | ----------------------------------------- |
| Portrait           | `public/images/`                   | JPEG, PNG or WebP recommended    | `portrait` in `profile.yaml`              |
| Résumé             | `public/resume/`                   | `.pdf`                           | `resumeFile` in `profile.yaml`            |
| Video              | `public/videos/`                   | `.mp4`, `.webm`                  | `media.sources` in `demos.yaml`           |
| Poster             | `public/images/`                   | `.jpg`, `.jpeg`, `.png`, `.webp` | `media.poster` in `demos.yaml`            |
| Captions           | `public/videos/`                   | `.vtt`                           | `media.captions` in `demos.yaml`          |
| GIF                | `public/images/`                   | `.gif`                           | `media.src` in `demos.yaml`               |
| GIF still          | `public/images/`                   | `.png`, `.jpg`, `.jpeg`, `.webp` | `media.still` in `demos.yaml`             |
| Project screenshot | `public/images/projects/<folder>/` | `.webp`, `.png`, `.jpg`, `.jpeg` | `showcase[].image.src` in `projects.yaml` |

Use lowercase file names with single hyphens between words and lowercase extensions. This is required
for everything except the portrait, and recommended for that too. The case must match exactly: a
mismatch can work on Windows but fail on Linux. Subfolders are not allowed, except for the portrait and project screenshots (one folder per project, in
`public/images/projects/`).

Validation checks that portrait, résumé, demonstration and project screenshot files exist inside `public/`. Except for the first few
bytes of the PDF, it does not check file contents, sizes or playback.

### Portrait

Set both `src` and `alt`. Illustrative example:

```yaml
portrait:
  src: /images/example-portrait.jpg
  alt: A short description of the photograph
```

A 5:6 portrait photo, such as 800×960, is a good starting point. The frame changes shape with the
window and crops the edges, so leave space around your face. Images are not resized automatically, so
keep the file small.

Once `src` is a real path, `pnpm content:validate`, `pnpm content:release-check` and `pnpm build` all
fail if the file is missing. The placeholder is allowed during development, but not for release. These
commands do not check that the file is an image. The browser tests check that it loads, but look at it
yourself too.

### Résumé PDF

Illustrative example:

```yaml
resumeFile: /resume/example-resume.pdf
```

A download button then appears on the résumé and contact pages. Validation checks that the file starts
with `%PDF-`, but not that it opens or is accurate. Open the PDF yourself and compare it with the
résumé page. Remove your home address, private phone number and any other personal details you do not
want to publish.

To remove the PDF, delete both the `resumeFile` line and the file. Deleting only the line leaves the
PDF public.

### Project media

A project can have feature previews with screenshots (`showcase`, see
[Feature previews](#feature-previews-showcase)), a text `illustration`, and a linked demonstration with a
video or GIF. Case studies and articles cannot include images.

For ScriptBoard, the suggested screenshot files are (none of them exists yet):

```text
public/images/projects/scriptboard/
  app-overview.webp
  smart-paste.webp
  smart-favorites.webp
  sanitizer.webp
```

Add each one to the matching preview in `projects.yaml`, for example
`image: { src: /images/projects/scriptboard/app-overview.webp, alt: … }`.

### Video

| Field      | Required?             | Format                                                                          |
| ---------- | --------------------- | ------------------------------------------------------------------------------- |
| `type`     | Yes                   | `video`                                                                         |
| `sources`  | Yes                   | One or two versions of the same recording, each a different file                |
| `duration` | Yes                   | The real length as quoted `"minutes:seconds"`                                   |
| `hasAudio` | Yes                   | `true` if the sound matters, such as speech or useful sounds; otherwise `false` |
| `poster`   | No; recommended       | A 16:9 frame from the recording                                                 |
| `captions` | Depends on `hasAudio` | `src`, `language` (such as `en` or `en-US`) and `label`                         |

MP4 (H.264 video and AAC audio) is recommended. If you also provide WebM, list the MP4 first. Set the
demonstration to `available` only once its files are in place.

Illustrative example of a video with narration:

```yaml
availability: available
media:
  type: video
  sources: [/videos/example-demo.mp4]
  poster: /images/example-demo.jpg
  captions:
    src: /videos/example-demo.vtt
    language: en
    label: English
  duration: "0:10"
  hasAudio: true
```

### Captions

| Recording                           | Required                                                          |
| ----------------------------------- | ----------------------------------------------------------------- |
| Meaningful audio (`hasAudio: true`) | Synchronized captions. A transcript alone is not enough           |
| Silent (`hasAudio: false`)          | Captions, or a `transcript` that describes what happens on screen |

Never set `hasAudio: false` just to avoid writing captions. Captions must match the speech and its
timing, and include important sounds. Validation only checks that the `.vtt` file exists, so watch the
whole video with captions on. If important information is only shown on screen, also describe it in
the narration or a text alternative. `transcript` goes at the same level as `media`, not inside it.

Illustrative example of a caption file:

```text
WEBVTT

00:00.000 --> 00:03.000
Example caption text.
```

### GIF

Every field is required. `alt` describes the animation, and `width` and `height` are its real size in
pixels, as unquoted whole numbers. The still image appears first, and the GIF plays only when a
visitor chooses it. Use a still that is the same size and comes from the same animation.

Illustrative example:

```yaml
availability: available
media:
  type: gif
  src: /images/example-demo.gif
  still: /images/example-demo.png
  alt: What the animation shows
  width: 1280
  height: 720
```

**Check:** run `pnpm content:validate`, then `pnpm build`. Open every asset in a browser.

## Choose a launch plan

Both plans must pass the same release check. Do not weaken or skip it.

### A. Focused launch

1. Complete your profile and portrait, site metadata, work history and skills. Add at least one
   genuine contact link.
2. Complete one strong featured project and its case study.
3. Publish at least one metric that you have checked. To present it as verified, confirm it against
   its evidence and use `verified`. The release check also accepts `reported`.
4. Keep at least one demonstration record. It can be an honest `planned` one. A real recording is
   optional.
5. **Publish at least one finished article**, and remove the other drafts.
6. For each additional project, either complete it, which can mean honestly describing it as
   `planned`, or remove it.
7. Remove optional content you do not need. A résumé PDF is optional.

**What was tested:** a focused launch with one project, one job, one planned demonstration, one metric
and one published article. It passed the release check and `pnpm check`, including the Overview at all
six sizes. Three tests that need an additional project or a walkthrough were skipped. This used
synthetic text in a temporary copy, so your own text still needs its layout checked.

**What limits a focused launch:**

| Limit                                         | What to do without changing the application                           |
| --------------------------------------------- | --------------------------------------------------------------------- |
| A portrait is required                        | Provide a real photo                                                  |
| At least one published article is required    | Finish one; removing all three is not possible unless you add another |
| At least one real metric is required          | Publish one you can support                                           |
| At least one demonstration record is required | Keep an honest `planned` record                                       |
| Demos and Writing stay in the navigation      | Make sure both pages are accurate and useful                          |
| The Overview has room for two jobs            | Choose one or two in `overview`; the résumé shows them all            |
| The Overview has room for three projects      | The featured one, plus up to two in `overview`                        |

**A one-project launch works.** Use `overview: []` in `projects.yaml`, and the bottom row still fills
its width. You can also keep other projects and label them `planned` or `inDevelopment` if that is
accurate. Launching without a portrait, articles, metrics or
demonstration records is not supported and needs an application change.

### B. Full portfolio launch

1. Complete everything in plan A.
2. Complete every project and case study you intend to publish.
3. Add the recordings you have, with posters and captions. Any others can stay `planned`.
4. Finish and publish every article you intend to include.
5. Complete your qualifications, résumé PDF and other optional content.
6. If you have more than two jobs or three projects, choose which ones the Overview shows.

## 14. Final validation

Run commands from the project's main folder. No fields or files are edited in this step.

| Command                      | What it proves                                                                                                               | What it does not prove                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `pnpm content:validate`      | Content follows the rules, records and Markdown files match, and the portrait (if set), résumé and demonstration files exist | That content is finished or true. Placeholders and drafts are allowed                      |
| `pnpm content:release-check` | The checks above pass, with no detected placeholders, placeholder claims or drafts                                           | That content is true, layouts work, or files show the right thing. See the gaps below      |
| `pnpm dev`                   | You can preview edits at `http://localhost:3000`. Refresh after changing YAML or Markdown                                    | That the built site works or is ready for release                                          |
| `pnpm build`                 | The static site builds in `out/`, and the portrait, résumé and demonstration files exist                                     | That content is finished. **It allows placeholders and drafts**                            |
| `pnpm serve:export`          | You can preview the last build at `http://localhost:3100`. It does not rebuild the site                                      | That the real host works. It does not support seeking in videos the way a real host should |
| `pnpm check`                 | Content rules, formatting, code checks, tests, the build and Chromium browser tests all pass                                 | That content is true or ready for release. **It does not run the release check**           |

Press `Ctrl+C` to stop `pnpm dev` or `pnpm serve:export`. If you have not set up the project yet,
follow “Getting started” in [CONTRIBUTING.md](../CONTRIBUTING.md#getting-started). To fix formatting
in one file without changing others, use `pnpm exec prettier --write <file>`. Illustrative example:

```sh
pnpm exec prettier --write content/data/profile.yaml
```

### What the release check misses

Check these yourself:

- **Placeholder markers without a closing `]`.** Search all of `content/` for `PLACEHOLDER`, ignoring
  case. Comments that explain placeholders are fine. No unfinished content may remain.
- **Unfinished text without the marker,** such as “TODO” or “TBC”.
- **What files contain.** It checks that the portrait, recordings and résumé exist, but not that they
  are the right files. Open each one.
- **Text lost after an unquoted ` #`.** See [YAML rules](#yaml-rules), and read every page.
- **Facts, interface text and existing project details.** The check cannot tell whether they are true.

### Final order

1. Finish every section you need in the [checklist](CONTENT_COMPLETION_CHECKLIST.md).
2. Run `pnpm content:validate` and fix any errors.
3. Run `pnpm content:release-check`. It must exit with code 0. Check the gaps listed above.
4. Run `pnpm build`, then `pnpm serve:export`. Review every page on desktop and mobile, then stop the
   server.
5. Run `pnpm check`, then complete the content regression section of the checklist.
6. If you change anything, run the release check, build and affected checks again.

**A passing `pnpm dev`, `pnpm build`, `pnpm check` or release check does not authorize deployment.**
Deployment needs separate approval in BUILD_ORDER_10. The deployment version must be built on Linux,
because Next.js 16.4.6 names some prefetch files incorrectly on Windows (QA-01 in the
[QA report](reviews/BUILD_ORDER_09_QA_REPORT.md)).

## Automated tests and your content

You should not need to change tests when you edit content. There are two kinds:

- **Controlled tests** use their own synthetic content or temporary page elements. They always cover
  both sides of a choice, such as a missing or real portrait, a planned or available recording, or a
  draft or published article. Synthetic content is only written to temporary folders.
- **Tests of your content** check that your pages match your files, links work and layouts fit. They do
  not expect particular names, placeholders or numbers of records.

These choices **do not need test changes:** adding a portrait, résumé PDF, recording or code example;
publishing articles; using any number of contact links; adding jobs or projects; changing which ones
the Overview shows; and renaming or removing records within [the limits](#what-you-can-remove).

On 2026-12-01, all of `pnpm check` passed with three sets of content: the current placeholders, a
completed synthetic set and a focused launch. The last two ran in a temporary copy of the project.

Some layout tests are skipped, with a reason, when no current content applies. For example, the card
arrow test needs a project besides the featured one. Two others need a demonstration with a
walkthrough, and one needs a demonstration without one. The content and page structure are still
covered by controlled tests.

**If a test fails after an edit, look for a real problem first:**

| What failed                      | Likely cause                                                               |
| -------------------------------- | -------------------------------------------------------------------------- |
| Content or reference checks      | A missing file, a slug that does not match, or an outdated `overview` list |
| Formatting                       | Run `pnpm exec prettier --write <file>`                                    |
| Overview fit                     | Text is too long; see [Overview layout](#overview-layout)                  |
| Page overflow                    | Text or a long address does not fit on a small screen                      |
| Résumé dates or mobile footer    | A very long job title, or too many contact links                           |
| Accessibility                    | Read the reported rule; check headings, labels and `alt` text              |
| A name that matches two elements | Two records of the same kind have the same name or title                   |

Do not restore placeholders, change true content, or skip or weaken tests to get a pass. If your
content is correct and fits, report the failure as a defect. On Windows, the known prefetch failure
(QA-01) is expected and does not make `pnpm check` fail.

## Inventory of unfinished content

This lists all 119 placeholders once each, as reported by `pnpm content:release-check` on 2026-12-01.
Line numbers in Markdown will change as you edit. Run the command for an up-to-date list.

The **Class** column uses the definitions in [Current state](#current-state). “Optional” means you can
delete the field or the record it belongs to. If you keep an optional record, its required fields still
need real values. All text fields must be non-empty.

### Draft articles (3)

These are separate from the placeholder count. All three are in `content/data/articles.yaml`.

| Article                               | Field                | Current value | What to do                                                                                          |
| ------------------------------------- | -------------------- | ------------- | --------------------------------------------------------------------------------------------------- |
| `utf8-boundary-failures`              | `articles[0].status` | `draft`       | Finish and publish it with a real `publishedOn` date, or [remove it](#remove-an-unfinished-article) |
| `security-critical-sanitizer-testing` | `articles[1].status` | `draft`       | Same as above                                                                                       |
| `golden-regression-testing`           | `articles[2].status` | `draft`       | Same as above                                                                                       |

`status` is required and must be `draft` or `published`. It appears in the writing catalog, on the
article page and where the article is listed as related. At least one article must be published.

### `content/copy/common.yaml` (3)

| Field or section         | Current value                                                                       | What to supply                                  | Format and rules     | Class    | Shown on                                                                          |
| ------------------------ | ----------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------- | -------- | --------------------------------------------------------------------------------- |
| `metadata.title`         | `[PLACEHOLDER: Your Name] — [PLACEHOLDER: Professional Title]`                      | Your name and title (two markers, replace both) | Text                 | Required | Browser tab and search title of the Overview                                      |
| `metadata.titleTemplate` | `%s — [PLACEHOLDER: Your Name]`                                                     | Your name after `%s —`                          | Text; must keep `%s` | Required | Browser tab and search title of every other page                                  |
| `metadata.description`   | `[PLACEHOLDER: One-sentence site description for search results and link previews]` | One sentence describing the site                | Text                 | Required | Search results: the Overview, the résumé and any page without its own description |

### `content/data/profile.yaml` (9)

| Field or section        | Current value                                                                                              | What to supply                               | Format and rules                                                                 | Class    | Shown on                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------- | -------- | --------------------------------- |
| `name`                  | `[PLACEHOLDER: Your Name]`                                                                                 | Your professional name                       | Text                                                                             | Required | Header, footer, résumé heading    |
| `professionalTitle`     | `[PLACEHOLDER: Full-Stack Software Engineer]`                                                              | Your current or target title                 | Text                                                                             | Required | Header                            |
| `headline`              | `[PLACEHOLDER: Your one-sentence headline about the software you build.]`                                  | One sentence about the software you build    | Text                                                                             | Required | Overview main heading             |
| `introduction`          | `[PLACEHOLDER: A short introduction: your focus, the problems you enjoy solving and the value you bring.]` | Your focus and strengths, in a few sentences | Text                                                                             | Required | Overview, résumé                  |
| `availability.label`    | `[PLACEHOLDER: Availability status]`                                                                       | Your real availability                       | Text; must agree with `isOpenToOpportunities`                                    | Required | Overview, résumé, contact         |
| `portrait.src`          | `[PLACEHOLDER: /images/portrait.jpg]`                                                                      | The path of your real photograph             | Path starting `/`, such as `/images/portrait.jpg`; the file must be in `public/` | Required | Overview                          |
| `portrait.alt`          | `[PLACEHOLDER: Portrait description, e.g. Your Name smiling, outdoors]`                                    | A short description of the photograph        | Text                                                                             | Required | Overview (read by screen readers) |
| `engineeringPhilosophy` | `[PLACEHOLDER: Two or three sentences on how you approach engineering work.]`                              | How you approach engineering work            | Text                                                                             | Required | Overview                          |
| `rolePreferences[0]`    | `[PLACEHOLDER: Preferred role]`                                                                            | A role you want, one per line                | List of text, no repeats; or delete `rolePreferences`                            | Optional | Contact                           |

### `content/data/socials.yaml` (3)

| Field or section | Current value                                                          | What to supply                 | Format and rules                                    | Class    | Shown on                         |
| ---------------- | ---------------------------------------------------------------------- | ------------------------------ | --------------------------------------------------- | -------- | -------------------------------- |
| `links[0].href`  | `[PLACEHOLDER: GitHub profile URL, https://github.com/...]`            | Your GitHub profile address    | `https://…`; keep `id: github`. Or delete the entry | Optional | Footer, contact, Overview button |
| `links[1].href`  | `[PLACEHOLDER: LinkedIn profile URL, https://www.linkedin.com/in/...]` | Your LinkedIn profile address  | `https://…`. Or delete the entry                    | Optional | Footer, contact                  |
| `links[2].href`  | `[PLACEHOLDER: Professional email as mailto:name@example.com]`         | Your public professional email | `mailto:` and one address. Or delete the entry      | Optional | Footer, contact                  |

### `content/data/metrics.yaml` (12)

| Field or section         | Current value                        | What to supply                         | Format and rules                                     | Class    | Shown on                                                  |
| ------------------------ | ------------------------------------ | -------------------------------------- | ---------------------------------------------------- | -------- | --------------------------------------------------------- |
| `metrics[0].value`       | `[PLACEHOLDER: Count]`               | The measured value                     | Text; quote plain numbers (`"120"`)                  | Keep one | Overview, case study                                      |
| `metrics[0].label`       | `[PLACEHOLDER: Passing tests]`       | What the value measures                | Text                                                 | Keep one | Overview, case study                                      |
| `metrics[0].claimStatus` | `placeholder`                        | Your decision after checking the value | `reported` or `verified` (`verified` needs evidence) | Keep one | Overview, case study: “Verified evidence” when `verified` |
| `metrics[1].value`       | `[PLACEHOLDER: Count]`               | The measured value                     | Text; quote plain numbers (`"120"`)                  | Keep one | Overview, case study                                      |
| `metrics[1].label`       | `[PLACEHOLDER: Property test cases]` | What the value measures                | Text                                                 | Keep one | Overview, case study                                      |
| `metrics[1].claimStatus` | `placeholder`                        | Your decision after checking the value | `reported` or `verified` (`verified` needs evidence) | Keep one | Overview, case study: “Verified evidence” when `verified` |
| `metrics[2].value`       | `[PLACEHOLDER: Duration]`            | The measured value                     | Text; quote plain numbers (`"120"`)                  | Keep one | Overview, case study                                      |
| `metrics[2].label`       | `[PLACEHOLDER: Latency (p95)]`       | What the value measures                | Text                                                 | Keep one | Overview, case study                                      |
| `metrics[2].claimStatus` | `placeholder`                        | Your decision after checking the value | `reported` or `verified` (`verified` needs evidence) | Keep one | Overview, case study: “Verified evidence” when `verified` |
| `metrics[3].value`       | `[PLACEHOLDER: Percent]`             | The measured value                     | Text; quote plain numbers (`"120"`)                  | Keep one | Overview, case study                                      |
| `metrics[3].label`       | `[PLACEHOLDER: Test coverage]`       | What the value measures                | Text                                                 | Keep one | Overview, case study                                      |
| `metrics[3].claimStatus` | `placeholder`                        | Your decision after checking the value | `reported` or `verified` (`verified` needs evidence) | Keep one | Overview, case study: “Verified evidence” when `verified` |

### `content/data/skills.yaml` (12)

| Field or section      | Current value              | What to supply              | Format and rules                                                  | Class    | Shown on |
| --------------------- | -------------------------- | --------------------------- | ----------------------------------------------------------------- | -------- | -------- |
| `groups[0].skills[0]` | `[PLACEHOLDER: Language]`  | A technology you really use | List of text; each name in one group only; at least one per group | Keep one | Résumé   |
| `groups[1].skills[0]` | `[PLACEHOLDER: Framework]` | A technology you really use | List of text; each name in one group only; at least one per group | Keep one | Résumé   |
| `groups[2].skills[0]` | `[PLACEHOLDER: Database]`  | A technology you really use | List of text; each name in one group only; at least one per group | Keep one | Résumé   |
| `groups[3].skills[0]` | `[PLACEHOLDER: Testing]`   | A technology you really use | List of text; each name in one group only; at least one per group | Keep one | Résumé   |
| `groups[4].skills[0]` | `[PLACEHOLDER: Cloud]`     | A technology you really use | List of text; each name in one group only; at least one per group | Keep one | Résumé   |
| `groups[4].skills[1]` | `[PLACEHOLDER: CI/CD]`     | A technology you really use | List of text; each name in one group only; at least one per group | Keep one | Résumé   |
| `overview[0]`         | `[PLACEHOLDER: Language]`  | A skill to highlight        | Must match a name in `groups` exactly; no repeats; at least one   | Keep one | Overview |
| `overview[1]`         | `[PLACEHOLDER: Framework]` | A skill to highlight        | Must match a name in `groups` exactly; no repeats; at least one   | Keep one | Overview |
| `overview[2]`         | `[PLACEHOLDER: Database]`  | A skill to highlight        | Must match a name in `groups` exactly; no repeats; at least one   | Keep one | Overview |
| `overview[3]`         | `[PLACEHOLDER: Testing]`   | A skill to highlight        | Must match a name in `groups` exactly; no repeats; at least one   | Keep one | Overview |
| `overview[4]`         | `[PLACEHOLDER: Cloud]`     | A skill to highlight        | Must match a name in `groups` exactly; no repeats; at least one   | Keep one | Overview |
| `overview[5]`         | `[PLACEHOLDER: CI/CD]`     | A skill to highlight        | Must match a name in `groups` exactly; no repeats; at least one   | Keep one | Overview |

### `content/data/experience.yaml` (16)

| Field or section               | Current value                                                                                   | What to supply                                                   | Format and rules                                           | Class    | Shown on         |
| ------------------------------ | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------- | -------- | ---------------- |
| `totalExperience`              | `[PLACEHOLDER: —]`                                                                              | Your total experience                                            | Text; or delete the line                                   | Optional | Overview         |
| `positions[0].role`            | `[PLACEHOLDER: Job Title]`                                                                      | Your exact job title                                             | Text                                                       | Required | Overview, résumé |
| `positions[0].organization`    | `[PLACEHOLDER: Company Name]`                                                                   | The employer                                                     | Text                                                       | Required | Overview, résumé |
| `positions[0].start`           | `[PLACEHOLDER: Start Date]`                                                                     | The month you started                                            | `YYYY-MM`                                                  | Required | Overview, résumé |
| `positions[0].end`             | `[PLACEHOLDER: End Date]`                                                                       | The month you left, or `present`                                 | `YYYY-MM` or `present`; not before `start`                 | Required | Overview, résumé |
| `positions[0].summary`         | `[PLACEHOLDER: One-line summary of your role and impact.]`                                      | One line about the role                                          | Text                                                       | Required | Overview         |
| `positions[0].description`     | `[PLACEHOLDER: Two or three sentences on your responsibilities and the systems you worked on.]` | Your responsibilities and the systems you worked on              | Text; or delete the line                                   | Optional | Résumé           |
| `positions[0].achievements[0]` | `[PLACEHOLDER: An accomplishment you can stand behind, with its result.]`                       | A result you can support                                         | List of text, no repeats; or delete the item               | Optional | Résumé           |
| `positions[0].achievements[1]` | `[PLACEHOLDER: Another accomplishment, with its result.]`                                       | A result you can support                                         | List of text, no repeats; or delete the item               | Optional | Résumé           |
| `positions[1].role`            | `[PLACEHOLDER: Job Title]`                                                                      | Details of an earlier job (see the same field of `positions[0]`) | Same rules as `positions[0]`; or delete the whole position | Optional | Overview, résumé |
| `positions[1].organization`    | `[PLACEHOLDER: Company Name]`                                                                   | Details of an earlier job (see the same field of `positions[0]`) | Same rules as `positions[0]`; or delete the whole position | Optional | Overview, résumé |
| `positions[1].start`           | `[PLACEHOLDER: Start Date]`                                                                     | Details of an earlier job (see the same field of `positions[0]`) | Same rules as `positions[0]`; or delete the whole position | Optional | Overview, résumé |
| `positions[1].end`             | `[PLACEHOLDER: End Date]`                                                                       | Details of an earlier job (see the same field of `positions[0]`) | Same rules as `positions[0]`; or delete the whole position | Optional | Overview, résumé |
| `positions[1].summary`         | `[PLACEHOLDER: One-line summary of your role and impact.]`                                      | Details of an earlier job (see the same field of `positions[0]`) | Same rules as `positions[0]`; or delete the whole position | Optional | Overview, résumé |
| `positions[1].description`     | `[PLACEHOLDER: Two or three sentences on your responsibilities and the systems you worked on.]` | Your responsibilities and the systems you worked on              | Text; or delete the line                                   | Optional | Résumé           |
| `positions[1].achievements[0]` | `[PLACEHOLDER: An accomplishment you can stand behind, with its result.]`                       | A result you can support                                         | List of text, no repeats; or delete the item               | Optional | Résumé           |

### `content/data/projects.yaml` (12)

| Field or section                                 | Current value                                                    | What to supply                                | Format and rules                                        | Class    | Shown on                              |
| ------------------------------------------------ | ---------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------- | -------- | ------------------------------------- |
| `projects[0].architecture.caption`               | `[PLACEHOLDER: Draft outline of the data flow, to be confirmed]` | A caption for the real design                 | Text; or delete `architecture`                          | Optional | Case study                            |
| `projects[0].architecture.stages[0].name`        | `[PLACEHOLDER: Clipboard capture]`                               | The name of a real stage                      | Unique text; 2 or more stages; or delete `architecture` | Optional | Case study                            |
| `projects[0].architecture.stages[0].description` | `[PLACEHOLDER: How clipboard content is read]`                   | What that stage really does                   | Text; or delete `architecture`                          | Optional | Case study                            |
| `projects[0].architecture.stages[1].name`        | `[PLACEHOLDER: Detection]`                                       | The name of a real stage                      | Unique text; 2 or more stages; or delete `architecture` | Optional | Case study                            |
| `projects[0].architecture.stages[1].description` | `[PLACEHOLDER: How sensitive values are recognized]`             | What that stage really does                   | Text; or delete `architecture`                          | Optional | Case study                            |
| `projects[0].architecture.stages[2].name`        | `[PLACEHOLDER: Redaction]`                                       | The name of a real stage                      | Unique text; 2 or more stages; or delete `architecture` | Optional | Case study                            |
| `projects[0].architecture.stages[2].description` | `[PLACEHOLDER: How matches are replaced]`                        | What that stage really does                   | Text; or delete `architecture`                          | Optional | Case study                            |
| `projects[0].architecture.stages[3].name`        | `[PLACEHOLDER: Sanitized output]`                                | The name of a real stage                      | Unique text; 2 or more stages; or delete `architecture` | Optional | Case study                            |
| `projects[0].architecture.stages[3].description` | `[PLACEHOLDER: Where the cleaned text goes]`                     | What that stage really does                   | Text; or delete `architecture`                          | Optional | Case study                            |
| `projects[0].claimStatus`                        | `placeholder`                                                    | Your decision after checking the whole record | `reported` or `verified` (`verified` needs evidence)    | Keep one | Case study: removes the “Draft” badge |
| `projects[1].claimStatus`                        | `placeholder`                                                    | Your decision after checking the whole record | `reported` or `verified` (`verified` needs evidence)    | Keep one | Case study: removes the “Draft” badge |
| `projects[2].claimStatus`                        | `placeholder`                                                    | Your decision after checking the whole record | `reported` or `verified` (`verified` needs evidence)    | Keep one | Case study: removes the “Draft” badge |

### `content/data/demos.yaml` (6)

| Field or section          | Current value                                                                           | What to supply                                    | Format and rules                                  | Class    | Shown on                                  |
| ------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------- | -------- | ----------------------------------------- |
| `demos[0].summary`        | `[PLACEHOLDER: One sentence on what the recording will show.]`                          | What the recording shows, or will show if planned | Text                                              | Keep one | Demo catalog and page; search description |
| `demos[0].walkthrough[0]` | `[PLACEHOLDER: Copy sample text that contains a synthetic API key.]`                    | A step in the recording                           | List of text, no repeats; or delete `walkthrough` | Optional | Demo page                                 |
| `demos[0].walkthrough[1]` | `[PLACEHOLDER: Show the sanitizer detecting the sensitive values.]`                     | A step in the recording                           | List of text, no repeats; or delete `walkthrough` | Optional | Demo page                                 |
| `demos[0].walkthrough[2]` | `[PLACEHOLDER: Paste the result and show the redacted output.]`                         | A step in the recording                           | List of text, no repeats; or delete `walkthrough` | Optional | Demo page                                 |
| `demos[1].summary`        | `[PLACEHOLDER: One sentence on what the recording will show.]`                          | What the recording shows, or will show if planned | Text                                              | Keep one | Demo catalog and page; search description |
| `demos[2].summary`        | `[PLACEHOLDER: One sentence on what the recording will show, once the project exists.]` | What the recording shows, or will show if planned | Text                                              | Keep one | Demo catalog and page; search description |

### `content/data/articles.yaml` (3)

| Field or section      | Current value                                                                            | What to supply                     | Format and rules | Class    | Shown on                                                       |
| --------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------- | ---------------- | -------- | -------------------------------------------------------------- |
| `articles[0].summary` | `[PLACEHOLDER: One or two sentences on the failure and what the article explains.]`      | What the finished article explains | Text             | Keep one | Writing catalog, article, related articles; search description |
| `articles[1].summary` | `[PLACEHOLDER: One or two sentences on how the sanitizer is tested and why it is hard.]` | What the finished article explains | Text             | Keep one | Writing catalog, article, related articles; search description |
| `articles[2].summary` | `[PLACEHOLDER: One or two sentences on golden tests that locked in a wrong baseline.]`   | What the finished article explains | Text             | Keep one | Writing catalog, article, related articles; search description |

### `content/data/qualifications.yaml` (3)

| Field or section             | Current value                            | What to supply          | Format and rules                                           | Class    | Shown on |
| ---------------------------- | ---------------------------------------- | ----------------------- | ---------------------------------------------------------- | -------- | -------- |
| `education[0].qualification` | `[PLACEHOLDER: Degree or qualification]` | Your real qualification | Text; or set `education: []`                               | Optional | Résumé   |
| `education[0].institution`   | `[PLACEHOLDER: Institution]`             | Where you earned it     | Text; or set `education: []`                               | Optional | Résumé   |
| `education[0].completed`     | `[PLACEHOLDER: Year]`                    | When you finished       | `YYYY-MM`, or a quoted year (`"YYYY"`); or delete the line | Optional | Résumé   |

### `content/case-studies/clipboard-security-sanitizer.md` (9)

Restructured for the ScriptBoard presentation in REVAMP_02.2 (it replaced 11 earlier placeholder sections).

| Field or section                                   | What to supply                                                        | Format and rules                                                              | Class    | Shown on   |
| -------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------- | ---------- |
| `## Product overview (line 19)`                    | What ScriptBoard is, who it is for and which problems it solves today | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Application interface (line 23)`               | The main window and how it is organized                               | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Smart Paste (line 27)`                         | The confirmed behavior, or remove the section / label it planned      | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Smart Favorites & Command History (line 31)`   | The confirmed behavior, or remove the section / label it planned      | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Security Sanitizer (line 35)`                  | What it detects and redacts, how it is triggered                      | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Technical architecture (line 39)`              | How the shell, interface and native side fit together                 | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Engineering challenges (line 43)`              | Hard problems and how you solved them                                 | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Testing and performance (line 47)`             | How it is tested and what was measured, with evidence                 | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Technical decisions and limitations (line 51)` | Alternatives, trade-offs and what it does not handle yet              | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |

### `content/case-studies/ai-resume-workspace.md` (5)

| Field or section                 | Current value                                                                            | What to supply                | Format and rules                                                              | Class    | Shown on   |
| -------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------- | -------- | ---------- |
| `## Overview (line 9)`           | `[PLACEHOLDER: What the workspace is for and the current state of the project.]`         | Real content for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Problem (line 13)`           | `[PLACEHOLDER: The problem with editing résumés by hand or with unsupervised AI tools.]` | Real content for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Completed work (line 17)`    | `[PLACEHOLDER: Only what is built and working today.]`                                   | Real content for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Planned work (line 21)`      | `[PLACEHOLDER: What is designed but not built yet, labeled as planned.]`                 | Real content for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Known limitations (line 25)` | `[PLACEHOLDER: Current gaps and open questions.]`                                        | Real content for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |

### `content/case-studies/response-lab.md` (4)

| Field or section                     | Current value                                                                    | What to supply                | Format and rules                                                              | Class    | Shown on   |
| ------------------------------------ | -------------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------- | -------- | ---------- |
| `## Proposed problem (line 10)`      | `[PLACEHOLDER: The frontend resilience problem this lab is meant to expose.]`    | Real content for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Intended approach (line 14)`     | `[PLACEHOLDER: How you plan to simulate failures, delays and edge cases.]`       | Real content for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Current status (line 18)`        | `[PLACEHOLDER: What exists today, if anything, and what comes next.]`            | Real content for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |
| `## Feasibility questions (line 22)` | `[PLACEHOLDER: The open questions that decide whether and how this gets built.]` | Real content for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Case study |

### `content/articles/utf8-boundary-failures.md` (6)

| Field or section                                   | Current value                                                                                         | What to supply                          | Format and rules                                                              | Class    | Shown on |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------- | -------- | -------- |
| `## The problem (line 10)`                         | `[PLACEHOLDER: What failed, where it showed up, and how it was noticed.]`                             | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Understanding UTF-8 byte boundaries (line 14)` | `[PLACEHOLDER: A short explanation of why byte offsets and character boundaries differ in UTF-8.]`    | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Root cause investigation (line 18)`            | `[PLACEHOLDER: How you narrowed the failure down, including the evidence that pointed to the cause.]` | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## The correction (line 22)`                      | `[PLACEHOLDER: The fix, with an owner-approved code excerpt in a fenced code block.]`                 | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Regression testing (line 26)`                  | `[PLACEHOLDER: The tests added so the failure cannot return.]`                                        | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Lessons learned (line 30)`                     | `[PLACEHOLDER: What you would do differently next time.]`                                             | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |

### `content/articles/security-critical-sanitizer-testing.md` (8)

| Field or section                                   | Current value                                                                                   | What to supply                          | Format and rules                                                              | Class    | Shown on |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------- | -------- | -------- |
| `## Security requirements (line 9)`                | `[PLACEHOLDER: What the sanitizer must never let through, and what it must never break.]`       | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Detection and redaction correctness (line 13)` | `[PLACEHOLDER: How you check that sensitive values are found and replaced correctly.]`          | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Edge cases (line 17)`                          | `[PLACEHOLDER: The inputs that are hard to handle and how the tests cover them.]`               | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## False-positive considerations (line 21)`       | `[PLACEHOLDER: How you balance missed secrets against redacting harmless text.]`                | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Property-based testing (line 25)`              | `[PLACEHOLDER: The properties you test and how inputs are generated.]`                          | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Regression coverage (line 29)`                 | `[PLACEHOLDER: How past failures are kept from returning.]`                                     | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Performance considerations (line 33)`          | `[PLACEHOLDER: How performance is measured. Link each number to its evidence or leave it out.]` | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Known limitations (line 37)`                   | `[PLACEHOLDER: What the tests do not cover yet.]`                                               | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |

### `content/articles/golden-regression-testing.md` (6)

| Field or section                                       | Current value                                                                  | What to supply                          | Format and rules                                                              | Class    | Shown on |
| ------------------------------------------------------ | ------------------------------------------------------------------------------ | --------------------------------------- | ----------------------------------------------------------------------------- | -------- | -------- |
| `## The purpose of golden testing (line 9)`            | `[PLACEHOLDER: What golden (snapshot) tests protect against.]`                 | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Identifying an incorrect baseline (line 13)`       | `[PLACEHOLDER: How you discovered that the approved output was itself wrong.]` | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Reviewing intentional output changes (line 17)`    | `[PLACEHOLDER: How changes to the expected output are reviewed.]`              | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Separating corrections from regressions (line 21)` | `[PLACEHOLDER: How to tell a fix from a new bug when the output changes.]`     | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Approving a new baseline (line 25)`                | `[PLACEHOLDER: The process for accepting a corrected baseline.]`               | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |
| `## Lessons learned (line 29)`                         | `[PLACEHOLDER: What changed in how you write and review golden tests.]`        | Real, reviewed writing for this section | Markdown; or remove the section if it does not apply (keep at least one `##`) | Keep one | Article  |

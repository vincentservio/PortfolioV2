# Owner content guide

This guide explains how to replace the placeholder content with your own and get the site ready for
release. You only edit YAML and Markdown files in `content/`, and add files to `public/`. You do not
need to change any React code.

Track your progress in [CONTENT_COMPLETION_CHECKLIST.md](CONTENT_COMPLETION_CHECKLIST.md), which lists
every unfinished field in priority order. Deployment is covered in [DEPLOYMENT.md](DEPLOYMENT.md).

**All examples in this guide are illustrative.** They show the format only. Never copy their names,
numbers or claims into your content.

## Current state

`pnpm content:release-check`, run on 2026-12-10 (REVAMP_05), found **59 placeholders and 3 draft
articles**, all in projects, case studies, demonstrations and articles. Your profile, contact links,
experience, skills, qualifications and metrics are complete. The command exits with code 1 until the
[Priority 1 items](CONTENT_COMPLETION_CHECKLIST.md#priority-1--release-blockers-the-release-check-fails-until-these-are-done)
are done, which is expected.

| Class        | Meaning                                                                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Required** | You must fill these in.                                                                                                                                                      |
| **Keep one** | Fill these in for everything you keep. You can remove extra records, skills or Markdown sections, but at least one must remain. [Removal rules](#what-you-can-remove) apply. |
| **Optional** | Fill these in, or delete the field, list item or record.                                                                                                                     |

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

## 5. Technical skills and engineering practices

The résumé's sidebar has two cards. Technical skills (REVAMP_07) shows **one category at a time**: a list
of categories on the left (a drop-down on phones) and the selected category's technologies on the right.
Engineering practices (REVAMP_07.1) shows **one topic at a time**: eight topic buttons above three
illustrated rows. On paper every category of both cards prints. Nothing about the cards is in React code:
you change them in YAML.

| Card                  | File                                      | Holds                                       |
| --------------------- | ----------------------------------------- | ------------------------------------------- |
| Technical skills      | `content/data/skills.yaml`                | Technologies, each with its logo or icon    |
| Engineering practices | `content/data/engineering-practices.yaml` | How you work: short notes with related tags |

The card headings and screen-reader labels are in `content/copy/resume.yaml` (`skillsTitle`,
`practicesTitle`, `skillsCategoriesLabel`, `practicesCategoriesLabel` (the name of the group of topic
buttons), `practiceTagsLabel`). The in-page links under the résumé introduction on phones and tablets
("Jump to") take their labels from `jumpLinks` in the same file.

After every change run `pnpm content:validate`. It names the file, the field and the problem.

### Technical skills (`content/data/skills.yaml`)

- `defaultCategory` (required): the category selected when the page opens: the `coreStack` id or a group id.
- `coreStack` (optional): the first category, a short list of skills you want seen first. It **references**
  skills by their exact name; each must also be in a group, where its logo or icon is configured. Delete
  the whole block to start with the first group.
- `groups` (required): the categories, in order. Each needs a unique `id` (lowercase, hyphenated), a
  `label`, an `icon` (from the icon list below) and at least one skill. A skill name may be in only one
  group; the check also catches the same name with different capitals or spacing ("Next.js", "next.js").
- `overview` (required): the skills on the Overview's Core Skills card, each also in a group. It is
  separate from `coreStack`, so changing one never changes the other.
- `logos`, `icons`, `logoCredits`: see "Technology logos and icons" below.

```yaml
defaultCategory: core-stack

coreStack:
  id: core-stack
  label: Core stack
  icon: layers
  skills:
    - TypeScript
    - React

groups:
  - id: languages
    label: Languages
    icon: code-xml
    skills:
      - TypeScript
      - Python
  - id: frontend
    label: Frontend
    icon: monitor
    skills:
      - React

overview:
  - TypeScript
  - React

logos:
  TypeScript: typescript
  React: { file: react, link: "https://react.dev" }
  Python: { file: python, symbol: "™" }
```

How to:

- **Add a technology:** add its name to a group's `skills`, then give it a `logos` or `icons` entry (a test
  lists any technology without one). Only list technologies you really use; there are no levels or years.
- **Change its category:** move the name to another group's `skills`. Its logo, `coreStack` and `overview`
  entries stay as they are, because they refer to the name.
- **Change the Core stack:** edit `coreStack.skills` (names from the groups, in the order you want).
- **Change category order:** move whole group blocks; categories appear in the order written, Core stack first.
- **Change the default category:** set `defaultCategory` to another category's `id`.
- **Remove or rename a technology:** change it in its group and anywhere else it is named (`coreStack`,
  `overview`, `logos`, `icons`). The check reports any name left behind.

### Engineering practices (`content/data/engineering-practices.yaml`)

Since REVAMP_07.1 the file has two parts:

- **`categories`: the practice records.** This is the complete list of how you work. The printed résumé
  shows every record, once, under its category, exactly as written.
- **`topics`: how the screen presents those records.** The card shows eight topic buttons in two rows of
  four; each topic shows three rows, each with a small line drawing. A topic only **refers** to records by
  their `id`; it never adds a practice or new wording.

#### The records (`categories`)

- `categories` (required): in print order. Each needs a unique `id`, a `label` (its printed heading), an
  `icon` and a `practices` list. A category with an empty list (`practices: []`) is **not printed**.
- Each practice:
  - `id` (required): lowercase, hyphenated, unique in the file. Topics refer to it.
  - `title` (required): the practice, in a few words.
  - `icon` (optional): a small line icon kept with the record. Not displayed at present: the screen
    shows the topic drawings instead, and paper leaves icons out.
  - `description` (optional): **how you applied it, in about 10–22 words, from real work.** Never invent
    responsibilities, scale, results or ownership. Leave it out until you can write it truthfully; the
    practice then shows its title (and tags) only.
  - `tags` (optional): 2–4 related practices. A tag may not repeat the practice's own title or another tag
    in the same practice (checked without regard to capitals or spacing).

#### The topics (`topics`)

- `defaultTopic` (required): the topic shown when the page opens (a topic `id`).
- Each topic, in button order (the first four make the top row):
  - `id` (required): lowercase, hyphenated, unique. The site uses the id, never the label.
  - `label` (required): the short text on the button ("AI").
  - `name` (required): the full name screen readers hear for the button and the rows ("AI & automation").
    It **must contain the label**, so someone using speech control can say what they see; this is why
    the Team button's name is "Team collaboration".
  - `category` (optional): the category whose records this topic shows. **Every record must appear in
    exactly one category topic**; the check names any record that is missing or listed twice.
    A topic without a `category` is a **curated view** (Highlights): it repeats records that already
    appear in their own topic and adds none.
  - `groups` (required): **exactly three** rows. Each:
    - `practices`: the record ids the row shows (one, or a few related ones).
    - In a category topic the row's heading is the first record's title, its text is every record's
      description, and its blue line of terms is the other records' titles followed by every tag. So nothing
      a record says is lost when records share a row. `title` and `summary` are not allowed here.
    - In a curated topic: `title` (required) is the row's heading; `summary` (optional) must be a passage
      **copied from one of the records' descriptions** (the check compares the words, ignoring capitals
      and the closing full stop). Without a summary the row shows the records' descriptions. No terms.
    - `illustration`: the drawing: `switch` (moon and switch), `trace` (a branching trace), `layers`
      (stacked surfaces), `window` (an application window), `chart` (bars) are complete drawings;
      `focus` (corner marks), `orbit` (a dashed orbit) and `frame` (a window frame) draw a frame around
      an `icon`, which they then require. The others take no icon.

```yaml
categories:
  - id: frontend-ui
    label: Frontend UI
    icon: monitor
    practices:
      - id: reusable-components
        title: Reusable component development
        description: Designed hundreds of reusable UI components and drove their adoption across engineering teams, reducing duplicate development effort.
        tags:
          - Design systems
      - id: web-accessibility
        title: Web accessibility
      - id: frontend-performance
        title: Frontend performance optimization

defaultTopic: highlights

topics:
  - id: highlights
    label: Highlights
    name: Highlights
    groups:
      - practices: [reusable-components]
        title: Component reuse
        summary: Designed hundreds of reusable UI components
        illustration: layers
      # … two more groups
  - id: frontend
    label: Frontend
    name: Frontend UI
    category: frontend-ui
    groups:
      - practices: [reusable-components]
        illustration: window
      - practices: [web-accessibility]
        illustration: focus
        icon: accessibility
      - practices: [frontend-performance]
        illustration: orbit
        icon: gauge
```

How to:

- **Add a practice:** add a record under its category's `practices` with a new `id` and a `title` (and a
  `description` only when it describes real work). Then add its id to one group of that category's
  topic, alone or next to a related record. The check fails until you do.
- **Edit a description or tags:** change the record. Every topic and the printed résumé follow.
- **Move records between rows:** move ids between the groups of the same topic. Keep three groups.
- **Change the Highlights:** edit the `highlights` groups: pick records by id, give each row a short
  title, and optionally a passage of the record's own description as its summary.
- **Change the default topic:** set `defaultTopic` to another topic `id`.
- **Rename a button:** change `label` and keep `name` containing it.

Keep the topics' layout in mind: eight topics fill two rows of four buttons on every screen size.

### Icon names

Categories, practices and the topic drawings use these line icons (Lucide drawings, decorative only). Any other name is rejected:

`accessibility`, `activity`, `bell`, `bell-ring`, `blocks`, `bot`, `boxes`, `brain-circuit`, `braces`, `bug`,
`chart-column`, `clipboard-list`, `cloud`, `code-xml`, `component`, `database`, `file-text`,
`flask-conical`, `gauge`, `git-merge`, `git-pull-request`, `infinity`, `layers`, `list-checks`, `messages-square`, `monitor`, `network`,
`refresh-cw`, `rocket`, `route`, `search-code`, `server`, `settings`, `shield-check`, `siren`,
`sparkles`, `split`, `terminal`, `timer`, `users`, `workflow`.

A new name is a small code change (`RESUME_ICONS` in `src/lib/content/schemas/professional.ts` and the
drawing in `src/components/portfolio/ResumeIcon/ResumeIcon.tsx`). These icons are separate from the
technology logos and icons below, which are files in `public/images/technologies/`.

### Review unresolved professional claims

The practice descriptions written in REVAMP_07 restate lines of `content/data/experience.yaml` without
enlarging them; practices without a description, and every tag, are your REVAMP_06 list, not yet
confirmed. Before release, go through
[`reviews/REVAMP_07_REPORT.md`](reviews/REVAMP_07_REPORT.md), "Professional claims requiring owner
confirmation": confirm, reword or remove each practice and tag, and add descriptions only where they are
true. The release check cannot judge whether a sentence is true; that review is yours.

### Technology logos and icons (optional)

Every technology can have a visual beside its name, in both the Overview's Core Skills card and the
résumé's Technical skills (including Core stack). All read the same entry, so it is configured once:

- `logos`: the technology's **own logo**, where its owner allows this use.
- `icons`: a **neutral concept icon** (a generic Lucide symbol, such as a database or a gauge) for concepts
  without a logo (SQL, REST APIs, WCAG) and for brands whose logo is not available for this use.

A skill with neither shows its name alone, which is always safe, but every current skill has one.

**Configured now (REVAMP_07):** all 67 technical skills have one: 27 logos and 40 neutral icons (REVAMP_07
added neutral icons for Atlassian Jira, Atlassian Confluence and Google AdSense, which moved here from the
former additional skills). Engineering practices have no logos. Sources, licenses and the reason for each icon are in [`design-v2/TECHNOLOGY_LOGOS.md`](design-v2/TECHNOLOGY_LOGOS.md).

Two logo options come from the owners' rules, not from design:

- `link`: React and GraphQL (LF Projects), Kubernetes (Linux Foundation) and Node.js, Jest, Webpack and Express
  (OpenJS Foundation) allow their logo without
  written permission only **as a link to the project's home page**. Keep their `link` while the logo is shown.
- `symbol`: the Python logo must always carry **™** (PSF trademark policy). It is drawn small beside the logo.

To give a skill a neutral icon instead (for example, if you prefer not to link a logo):

1. Pick an icon at [lucide.dev/icons](https://lucide.dev/icons) and run
   `pnpm exec tsx scripts/generate-technology-icon.ts <icon-name>`. It writes
   `public/images/technologies/icons/<icon-name>.svg` in the site's neutral color.
2. Move the skill from `logos` to `icons` in `content/data/skills.yaml` (a skill may be in only one), and
   remove its now unused credit from `logoCredits`.

To add or change a logo:

1. **Check the brand's rules first.** A free icon collection licenses the drawing, not the trademark. Docker,
   AWS, GitHub, Postman, Amplitude and Cypress require permission for their logos on a site like this one;
   PostgreSQL's rules are unclear. If in doubt, use a neutral icon.
2. **Get the SVG from the brand's own media kit or repository.** Never use a website favicon or a remote URL.
3. **Use the brand's variant for dark backgrounds** where it has one. Do not recolor a logo whose rules forbid it.
4. **Save it** as `public/images/technologies/<name>.svg`, with a lowercase, hyphenated name such as
   `typescript.svg`. It must be a plain, static SVG under 32 KB: no scripts, event handlers, embedded images,
   links or references to other files. References inside the file (`#id`) are fine. The check rejects anything
   else and says why.
5. **Add it in `content/data/skills.yaml`**, keyed by the exact skill name, and add any notice the brand or the
   artwork license requires to `logoCredits`:

   ```yaml
   logos:
     TypeScript: typescript
   logoCredits:
     - "Example logo by Example Author, licensed under CC BY 3.0."
   ```

   The credits sit under the Engineering practices card (not on paper): a one-sentence summary
   (`logoCreditsSummary` in `content/copy/resume.yaml`) with every notice under "View full logo credits".
   The footer shows a "Logo credits" link to them on every page while the list is not empty.

6. **Add its license and notices** to `public/images/technologies/LICENSES.txt`, served next to the
   logos: the full license text for MIT or similar licenses, the credit and license link for CC BY, and
   the trademark statement. A test fails if a configured logo file is not named there.
7. **Record it** in `docs/design-v2/TECHNOLOGY_LOGOS.md`: source URL, date, license, SHA-256 and required notice.

The logo or icon is decorative: the skill name beside it is what screen readers announce (a linked logo's
link is named after the skill).

Illustrative example (configuring an existing approved logo file for a skill):

```yaml
groups:
  - id: frontend
    label: Frontend
    icon: monitor
    skills:
      - Vite
logos:
  Vite: vite # public/images/technologies/vite.svg, already recorded in TECHNOLOGY_LOGOS.md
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
6. Optional, for other browsers: run `pnpm exec playwright install firefox webkit` once, then
   `pnpm test:e2e:browsers` (Firefox, WebKit and a WebKit phone). It needs a fresh `pnpm build`.
7. If you change anything, run the release check, build and affected checks again.

**A passing `pnpm dev`, `pnpm build`, `pnpm check` or release check does not authorize deployment.**
Deployment needs separate approval; follow [DEPLOYMENT.md](DEPLOYMENT.md). The deployment version must
be built on Linux, because Next.js 16.4.6 names some prefetch files incorrectly on Windows (QA-01 in
the [QA report](reviews/BUILD_ORDER_09_QA_REPORT.md)). A Linux build was verified correct in REVAMP_05.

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

The current, field-by-field list (59 placeholders and 3 draft articles on 2026-12-10, grouped by
priority) is in [CONTENT_COMPLETION_CHECKLIST.md](CONTENT_COMPLETION_CHECKLIST.md#priority-1--release-blockers-the-release-check-fails-until-these-are-done).
It replaces the 2026-12-01 inventory that used to be here: the profile, site metadata, contact,
metrics, skills, experience and qualifications placeholders it listed have all been completed.
Run `pnpm content:release-check` for the live list.

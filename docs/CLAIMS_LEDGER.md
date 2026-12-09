# Claims ledger

The portfolio's credibility depends on never presenting an unverified statement as fact. This
ledger defines how content moves from placeholder to published claim.

## Content states

| State           | Meaning                                                                                           | Allowed in development | Allowed in public release                   |
| --------------- | ------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------- |
| **Placeholder** | Stand-in text marked with `"[PLACEHOLDER: Your Name]"`                                            | Yes                    | **No.** `pnpm content:release-check` fails. |
| **Reported**    | A real statement from the owner without linked evidence (for example "Reduced build time by 40%") | Yes                    | Yes, presented without a "verified" label   |
| **Verified**    | A real statement backed by an evidence link (test report, PR, recording, public metric)           | Yes                    | Yes, and may be labeled verified            |

## Placeholders (implemented)

- The reserved marker is `[PLACEHOLDER: Description]`. It can fill a whole value
  (`"[PLACEHOLDER: Your Name]"`) or part of one (`"Jane Doe — [PLACEHOLDER: Professional Title]"`).
- Ordinary bracketed text is real content and is never treated as a placeholder. Examples:
  `API_KEY=[REDACTED]`, `array[index]`, `[1, 2, 3]` and Markdown links. Regression tests in
  `src/lib/content/placeholders.test.ts` cover these.
- Matching is case-insensitive and also catches malformed markers such as `[placeholder]` or
  `[PLACEHOLDER Your Name]`, so a typo cannot slip past the release check.
- Quote values that start with `[`. Unquoted YAML reads `[value]` as a list, and schema validation
  rejects it with "expected string, received array".
- `pnpm content:validate` and `pnpm build` accept placeholders, so development and private previews are
  never blocked by missing content.
- `pnpm content:release-check` lists every remaining placeholder by file and field and exits with an
  error. That rejection is the expected result while placeholder content remains, not an application failure.
- Content marked `isDevelopmentOnly` in `CONTENT_FILES` (currently only `copy/preview.yaml`, which is never
  exported) is still schema-validated, but its placeholders do not block a release.
- Optional information you do not have yet should be **removed**, not left as a placeholder, once the
  schema marks that field optional.

## Reported and verified claims (implemented, BUILD_ORDER_03)

Claim-bearing records (`data/metrics.yaml` and `data/projects.yaml`) carry:

```yaml
- label: Build time reduction
  value: 40%
  claimStatus: verified # placeholder | reported | verified
  evidenceUrl: https://… # public evidence, or:
  evidenceNote: Internal CI report, available on request # private evidence, never shown
```

**`verified` is the owner's explicit decision, not something a link proves** (BUILD_ORDER_03.2). A link
can be attached to a `reported` claim as supporting material without making it verified. A `verified` claim
needs either a public `https:` `evidenceUrl` or a private `evidenceNote` that records where the evidence is
kept, so confidential evidence never has to be published. The site never shows `evidenceNote`.

**How the note is kept private (BUILD_ORDER_04).** The page loaders (`getMetrics()`, `getProjects()`) remove
`evidenceNote` before any page sees a record, and the `Metric` and `Project` types used by pages do not have
the field. Only the release tooling reads the raw YAML. `tests/e2e/private-evidence.spec.ts` scans every file
in `out/` (HTML, React Server Component payloads, JavaScript, CSS) for every stored note. It was verified with a
temporary synthetic note on a verified metric: the verified label rendered, the note appeared in none of the
exported files, and a deliberately planted copy was caught. The synthetic content was then removed.

The release check rejects `claimStatus: placeholder` in addition to the text marker (`findPlaceholderFields`,
`placeholders.test.ts`, `tests/integration/releaseCheck.test.ts`). This modeled status is how structured
records mark placeholder claims. The `[PLACEHOLDER: …]` marker covers free text. The UI never uses color
alone: only a verified metric shows the "Verified evidence" label, linked when the evidence is public; a
reported one shows no label, even when it has a link.

**Display during development (BUILD_ORDER_03.2).** Pages show each marker as its short description
(`formatContentForDisplay`, applied in `page.tsx` and `layout.tsx`), so `[PLACEHOLDER: Job Title]` reads
"Job Title", and an unresolved metric value reads "—" (`placeholderValue` in `copy/overview.yaml`). The stored
YAML is unchanged, so the release check still sees every marker. Keep placeholder descriptions short and
readable as sample text.

The three project records (names, summaries, technologies, status) come from the approved design reference
and are **not yet confirmed by the owner**, so each is `claimStatus: placeholder` and blocks release.

**Feature previews (REVAMP_02.2).** The featured record is presented as ScriptBoard, with the owner-supplied
name and summary (shortened so the card keeps its height). Each `showcase` entry carries its own
`availability`: only `confirmed` previews are published. App UI and Sanitizer are `confirmed`: both were
checked in the ScriptBoard repository (commit `6a4183a`) during the SCRIPTBOARD_SHOWCASE_01 audit. Smart
Paste and Smart Favorites are `unconfirmed`, because no implementation was found in that repository; they
stay off every page until the owner confirms them in the running application. No screenshot exists yet;
each confirmed preview shows a labelled placeholder.

## Media

Never present generated portraits, generated screenshots or nonexistent recordings as real.
Media references will be validated to exist in `public/` (BUILD_ORDER_05). A missing recording is
shown as an accessible placeholder state.

## Ledger

Record each published claim here when it is introduced (BUILD_ORDER_03 onward).

| Claim                                          | File                                       | Status   | Evidence                 | Date verified |
| ---------------------------------------------- | ------------------------------------------ | -------- | ------------------------ | ------------- |
| 1.5M+ daily users on the platform              | `data/metrics.yaml` (`daily-users`)        | reported | Owner's résumé (FanDuel) | —             |
| ~70% of FanDuel's app portfolio contributed to | `data/metrics.yaml` (`portfolio-reach`)    | reported | Owner's résumé (FanDuel) | —             |
| 85%+ unit test coverage with Jest              | `data/metrics.yaml` (`unit-test-coverage`) | reported | Owner's résumé (FanDuel) | —             |
| Fewer than 15 rewards transfer errors per day  | `data/metrics.yaml` (`rewards-errors`)     | reported | Owner's résumé (FanDuel) | —             |

# REVAMP_05.1 — Final performance and release safeguards

Date: 2026-12-10. Branch `update-clipboard`, uncommitted (nothing committed, pushed or deployed). ScriptBoard
was not touched. No professional content, placeholder, media configuration or design was changed.

## 1. Font-loading investigation

**Configuration found.** Geist Sans and Geist Mono came from the `geist` package (1.9.2), which calls
`next/font/local`. That gives self-hosted WOFF2 files, `<link rel="preload">` for both, `font-display: swap`,
and one generated fallback face:

```css
@font-face { font-family: "GeistSans Fallback"; src: local(Arial);
  ascent-override: 94.56%; descent-override: 27.76%; line-gap-override: 0%; size-adjust: 106.28% }
```

So metric overrides were already in use. The defect was their granularity: one Arial Regular face, sized on
regular-weight average character width, served **every** weight.

**Measured cause.** The width of every text element on every route was measured in Geist and in the fallback,
grouped by weight (Chromium, owner content):

| Weight | Fallback width / Geist width (before) | Why                                                     |
| ------ | ------------------------------------- | ------------------------------------------------------- |
| 400    | 1.032                                 | Size-adjust slightly too large for this site's text     |
| 500    | 1.026 (spread 0.99–1.11)              | Arial Regular stands in for Geist Medium                |
| 700    | 0.952 (Overview headline 0.930)       | Bold text was Arial Regular thickened by the browser    |

At 1440 × 900 the bold headline therefore fit in 3 lines in the fallback but takes 4 in Geist, and the
regular introduction took 4 lines in the fallback but 3 in Geist. The hero grew 12 px when Geist arrived and
the cards below moved.

**Options evaluated.**

| Option                                         | Result                                                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Existing Next.js optimization                  | Already on (self-hosting, preload, generated fallback); its single face is the cause                        |
| Preloading                                     | Geist Sans is already preloaded; dropping the Mono preload was measured in REVAMP_05: no change              |
| `font-display: optional`                       | Would remove the shift by keeping the fallback for the whole first visit on slow connections: visible change, not taken |
| Hide or delay the headline, or a loading screen | Forbidden by the brief                                                                                     |
| Hero layout change                             | Forbidden without approval; not needed                                                                      |
| **Metric-matched fallback per weight**         | **Chosen**: no visible change once Geist loads, fixes the shift at its cause                                |

## 2. Implemented solution

- `src/app/fonts.ts`: Geist Sans is declared in the project with `next/font/local`, from the **same file** in
  the `geist` package, the same variable (`--font-geist-sans`), weight range, `display: swap` and preload.
  Only next/font's generated fallback is turned off (`adjustFontFallback: false`). The exported font file has
  the same content hash as before. Geist Mono is unchanged.
- `src/styles/_fonts.scss`: four `@font-face` rules for **"Geist Fallback"**, one per weight band, each
  sized so its text takes Geist's width. The ascent and descent overrides keep Geist's vertical metrics
  (1005/295 per 1000):

  | Weights | Local font                           | size-adjust | Width vs Geist after (Chromium / Firefox) |
  | ------- | ------------------------------------ | ----------- | ----------------------------------------- |
  | 100–449 | Arial (Liberation Sans on Linux)     | 102.9%      | 0.998 / 0.999                             |
  | 450–549 | Arial Bold                           | 97.6%       | 0.992 / 0.993                             |
  | 550–649 | Arial Bold                           | 100.1%      | 1.009 / 1.009                             |
  | 650–900 | Arial Bold                           | 103.1%      | 1.002 / 1.002                             |

  Medium text uses Arial Bold, not Regular. A first version used Regular at 103.4%; the full benchmark showed
  it made the `/projects` filter buttons wrap differently at 390 px (CLS 0.0001 → 0.087). Arial Bold matches
  Geist Medium's letter widths far more evenly, which removed it.
- `src/styles/_vars.scss`: `$fontFamilySans` is `var(--font-geist-sans), "Geist Fallback", system-ui, sans-serif`.
- `src/styles/globals.scss` loads the faces; `src/app/layout.tsx` uses the project's `geistSans`.
- No new dependency, no inline styles, no content change.

**Trade-offs and limits**

- The fallback is still visible on a slow first visit, now at Geist's widths; it is a different typeface, so
  letter shapes change at the swap, but lines no longer re-wrap and nothing moves.
- Faces need Arial or Liberation Sans installed (Windows, macOS, iOS, and Linux with `fonts-liberation`,
  which Playwright installs in CI). Without either, the stack falls through to `system-ui`, as before.
- **Playwright's Windows WebKit** resolves `local()` only by family name (probed on a blank page). Each bold
  face therefore ends with `local("Arial")`. In that engine semibold and bold text still match
  (1.009, 1.002), but medium text gets Arial Regular sized for Bold and is about 7% narrower. That is
  recorded as a WebKit exception in the test. **Safari was not tested**: its `local()` lookup goes through
  CoreText and may resolve the PostScript names; this is unverified.
- The sizes were measured with the current owner content. They are averages over every route, so
  different content keeps them close, but a specific line can still land on a wrap boundary. The new test
  guards the averages, not individual lines.
- If the Geist font file changes (a `geist` upgrade), re-measure the four sizes.

## 3. Before-and-after CLS (laboratory)

Identical conditions for both: the same machine and Playwright Chromium. Each load used a fresh browser
context with the CDP cache disabled (cold cache) and waited for network idle plus 1.5 s. Network
conditions:
- **unthrottled**;
- **throttled** (4× CPU, 150 ms RTT, 1.6 Mbps, as in REVAMP_05);
- **10 Mbps** (40 ms RTT, no CPU throttling).

The "before" export was rebuilt from the pre-change source and served on a second port.

7 routes × 4 viewports × 3 conditions = 84 cases, 3 runs each (5 runs for the Overview). The values were
identical across runs in every case.

**Overview (`/`)**

| Viewport    | Throttled before | Throttled after | 10 Mbps before | 10 Mbps after | Unthrottled |
| ----------- | ---------------- | --------------- | -------------- | ------------- | ----------- |
| 1440 × 900  | **0.2085**       | **0.0018**      | **0.2085**     | **0.0018**    | 0 → 0       |
| 1280 × 800  | 0.0096           | 0.0017          | 0.0096         | 0.0017        | 0 → 0       |
| 1920 × 1080 | 0.0012           | 0.0003          | 0.0012         | 0.0003        | 0 → 0       |
| 390 × 844   | 0.0160           | 0.0003          | 0              | 0             | 0 → 0       |

**All routes**

| Measure                                 | Before | After  |
| --------------------------------------- | ------ | ------ |
| Worst case (any route, any condition)   | 0.2085 | 0.0214 |
| Sum of the 84 case maxima               | 0.7825 | 0.2078 |
| Cases that got worse                    | —      | **0**  |

Notable improvements: `/resume` at 390 px 0.068 → 0; `/demos` at 390 px 0.033 → 0. The remaining highest value
(`/resume` at desktop sizes, about 0.02) was 0.023 before and is not font wrapping. The final build was
re-measured on `/` and `/projects` after the last CSS change, with the same results.

These are lab numbers from one machine, not field Core Web Vitals.

## 4. Design and content preservation

- **Screenshots:** 9 routes × 6 viewports (320 to 1920 px), full page, reduced motion, before and after. All
  **54 of 54 are pixel-identical once Geist has loaded.** Only the brief fallback state differs, as intended.
  Evidence: `docs/screenshots/revamp-05-1/overview-1440x900-fallback-font-{before,after}.png`. The before
  shot shows the 3-line headline squeezed into a thickened Arial Regular; the after shot wraps in 4 lines,
  as Geist does.
- **Content and assets:** `content/` and `public/` are byte-identical to the start of the phase (37 files,
  SHA-256), including the media configuration in `content/data/demos.yaml`.
- **Responsive:** every existing responsive, containment and overflow test passes in all five projects.

## 5. CI dependency security

`.github/workflows/quality.yml` gains a second job, **"Dependency audit"**, which runs `pnpm audit`:
- **Steps:** checkout with `persist-credentials: false`, then `pnpm/action-setup`. Both use the same
  commit-SHA pins as the quality job.
- **When:** on every push to main and every pull request (the workflow's existing triggers).
- **Fails:** on any advisory of any severity, or if the registry cannot be reached. Nothing is ignored or
  allowed to continue on error.
- **Visibility:** a separate job, so a new advisory shows as its own failed check and doesn't hide the
  quality results.
- **No install:** it reads only `pnpm-lock.yaml`. Verified locally in a folder holding only `package.json`,
  `pnpm-lock.yaml` and `pnpm-workspace.yaml`: exit 0, "No known vulnerabilities found".
- **Unchanged:** the workflow-level `permissions: contents: read`, the frozen-lockfile install,
  `minimumReleaseAge`, `allowBuilds` and exact pins. No external service or dependency was added.
- **Not added:** a scheduled run. Advisories published between pushes appear on the next push or pull
  request. A weekly `schedule:` trigger would catch them sooner, but it would also run the whole quality
  job, so it is left as an owner choice.

Documented in `docs/DEPENDENCIES.md`, `docs/ENGINEERING_STANDARDS.md`, `docs/ARCHITECTURE.md` and
`docs/DEPLOYMENT.md`.

## 6. Test results (final source, owner content)

| Command                      | Exit         | Result                                                                                                        |
| ---------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                 | 0            | Vitest 491/491 (48 files); Playwright 246 passed, 4 skipped, including the Windows prefetch expected failure  |
| `pnpm test:e2e:browsers`     | 0            | 450 passed, 13 skipped (Firefox, WebKit, WebKit phone), including the Windows prefetch expected failure in two engines |
| `pnpm audit`                 | 0            | No known vulnerabilities found                                                                                |
| `pnpm content:release-check` | 1 (expected) | 59 placeholder values and 3 draft articles, unchanged                                                         |

**New test:** `tests/e2e/font-fallback.spec.ts`, on `/` and `/resume` in all five projects (+4 in `pnpm check`,
+6 in the browsers run). It checks three things:
- "Geist Fallback" directly follows Geist in the font stack.
- All four faces resolve to an installed font.
- Each weight's fallback text is within 2% of Geist's width. The one exception is medium text in WebKit,
  which is recorded as a test annotation, not silently skipped.

While writing it:
- Firefox failed until the pattern accepted unquoted family names (a test bug).
- WebKit's failure exposed the `local()` lookup limit described in §2.

## 7. Windows prefetch limitation and Linux build requirement (still open)

Unchanged and documented in `docs/DEPLOYMENT.md` §2 and `CONTRIBUTING.md`:
- **The defect:** Next.js 16.4.6 on Windows writes `__next.<segment>/__PAGE__.txt` folders where the client
  requests `__next.<segment>.__PAGE__.txt` files (QA-01). Navigation still works, but every page makes
  failing prefetch requests.
- **Linux:** builds are correct, as verified in REVAMP_05 in Docker.
- **Rule:** deploy only a Linux build, as CI produces. Windows builds are for local preview.
- **The test:** stays marked `test.fail(process.platform === "win32")`. After any Next.js upgrade, a Windows
  pass makes Playwright fail that test, so the fix cannot go unnoticed.

## 8. Remaining release blockers (owner)

The release check is unchanged: **59 placeholders and 3 drafts**.
- **Projects:** architecture fields and claim statuses in `projects.yaml`.
- **Case studies:** 9 ScriptBoard sections and 9 sections across the others.
- **Demonstrations:** 6 fields in `demos.yaml`.
- **Articles:** 23 article fields, and 3 drafts to publish or remove.
- **Before release:**
  - the truth review (`docs/CLAIMS_LEDGER.md`);
  - the host, domain and deployment approval.
- **Logos:** the Next.js, Tailwind CSS and Buildkite logos are still an owner choice.

The font-shift decision listed in DEPLOYMENT §9 is resolved and removed. The full list is in
`docs/CONTENT_COMPLETION_CHECKLIST.md`.

## 9. Files modified in REVAMP_05.1

| File                                                               | Change                                                       |
| ------------------------------------------------------------------ | ------------------------------------------------------------ |
| `src/app/fonts.ts` (new)                                           | Geist Sans declaration without next/font's single fallback   |
| `src/styles/_fonts.scss` (new)                                     | Four per-weight "Geist Fallback" faces                       |
| `src/styles/_vars.scss`                                            | Fallback added to `$fontFamilySans`; comment                 |
| `src/styles/globals.scss`                                          | Loads `_fonts.scss`                                          |
| `src/app/layout.tsx`                                               | Uses `geistSans` from `./fonts`                              |
| `tests/e2e/font-fallback.spec.ts` (new)                            | Fallback width regression test                               |
| `.github/workflows/quality.yml`                                    | "Dependency audit" job                                       |
| `docs/DEPLOYMENT.md`                                               | Audit, Windows limitation, verification, open decisions      |
| `docs/DEPENDENCIES.md`, `docs/ENGINEERING_STANDARDS.md`, `docs/ARCHITECTURE.md`, `CONTRIBUTING.md` | CI audit, Linux build rule      |
| `docs/ACCEPTANCE_CRITERIA.md`, `docs/design-v2/REVAMP_BUILD_ORDER.md` | REVAMP_05 accepted; REVAMP_05.1 section                    |
| `docs/reviews/REVAMP_05_1_REPORT.md` (new), `docs/screenshots/revamp-05-1/` (new) | This report and evidence                        |

## 10. Final engineering verdict

**Engineering is release-ready.**
- The only open performance finding, the Overview font shift, is fixed without any visible design change.
- The audit now runs in CI.
- Every check passes with owner content.

**Public release still waits on the owner:**
- the content (the release check is intentionally strict and fails);
- the truth review;
- choosing a host and domain;
- deployment approval, with the deployed export built on Linux.

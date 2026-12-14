# REVAMP_05 — Final engineering QA, security and release readiness: report

Branch `update-clipboard` at `436cb38` (REVAMP_03 committed by the owner), with the REVAMP_04 and REVAMP_05 work
uncommitted. Not committed, pushed, merged or deployed. ScriptBoard not touched. No screen redesigned.

**Engineering readiness:** ready. **Public release readiness:** not ready, by design. The release gate still
reports 59 placeholders and 3 draft articles that only the owner can complete (§15).

## 1. Repository status and baseline

- **Branch and tree:** branch `update-clipboard`; 33 working-tree entries from REVAMP_04, all intact; owner
  `content/` and `public/` checksummed first (36 files).
- **Baseline `pnpm check`:** exit 0. Vitest 490 / 490; Playwright 235 passed, 2 skipped, plus the Windows prefetch
  expected failure.
- **Release check:** exit 1, with 59 placeholders and 3 drafts.
- **`pnpm audit`:** exit 1, with 4 advisories.
- **Logos and export:** 10 logos; 123 export files.

All matched the reported baseline.

## 2–4. Security advisories, resolution, dependency changes

| Advisory | Package | Severity | Path | Exposure | Fixed in | Now |
| --- | --- | --- | --- | --- | --- | --- |
| GHSA-ghv9-86vm-4v8m | cross-spawn 7.0.6 | Critical | `eslint` → `cross-spawn` (transitive) | Development only; Windows command injection via batch files | 7.1.0 | **7.1.2** |
| GHSA-m6qr-m48x-3xhh | cross-spawn 7.0.6 | High | same | same; argument injection | 7.1.0 | **7.1.2** |
| GHSA-w3gc-668g-rf8f | cross-spawn 7.0.6 | High | same | same; non-plain command names | 7.1.1 | **7.1.2** |
| GHSA-3924-r96c-gp9w | minimatch 11.0.9 | Low | `eslint-config-next` → … → `@typescript-eslint/typescript-estree` → `minimatch` | Development only; matcher cache-key weighting | 11.0.10 | **11.0.10** |

- **Resolved: all four. Remaining: none.** `pnpm audit` and `pnpm audit --prod` report no known vulnerabilities.
- **How:** `pnpm update cross-spawn`, then `pnpm update minimatch`. Both fixes are inside the ranges the
  parents already declare (`^7.0.6`, `^11.0.1`), so no override was needed.
- **Release age:** cross-spawn 7.1.2 was published 2026-11-29, and minimatch 11.0.10 on 2026-11-30.
  minimatch 11.0.11 and 11.0.12 are under 7 days old, so `minimumReleaseAge` correctly excluded them. The
  `minimatch@3.1.5` copies were not touched.
- **Files changed:** `pnpm-lock.yaml` only, 8 lines. `package.json` dependencies, exact pinning,
  `minimumReleaseAge` and `allowBuilds` are unchanged. A frozen install works.
- **Not done:** `eslint@9.39.5` is deprecated in favor of 10.x, a major upgrade unrelated to these advisories.
- **Record:** `docs/DEPENDENCIES.md`.

## 5. Browser compatibility

New opt-in Playwright projects run the whole suite against the production static export: `firefox`
(Desktop Firefox), `webkit` (Desktop Safari profile) and `mobile-webkit` (iPhone 15 profile). The script is
`pnpm test:e2e:browsers`, with workers capped at 6. `pnpm check` and CI keep the two Chromium projects, so CI
needs no new browsers.

**Engines:** Chromium 159, Firefox 159 and WebKit (Playwright build, "Version/27.2"), all on Windows 11.

**Playwright WebKit is not Safari.** No real Safari was tested; Safari compatibility is not independently
verified.

| Area | Chromium | Firefox | WebKit (desktop + phone) |
| --- | --- | --- | --- |
| Overview, every secondary screen, 404 | ✓ | ✓ | ✓ |
| Navigation, active states, desktop inner scrolling, mobile page scrolling | ✓ | ✓ | ✓ |
| Feature tabs (arrow keys, Tab to panel) | ✓ | ✓ | ✓ |
| MediaLightbox (synthetic screenshot; dialog focus and restore) | ✓ | ✓ | ✓ |
| Native video: load, play, pause, seek, duration, captions | ✓ | ✓ | ✓ (with MP4 first, §7) |
| GIF still → animation on request | ✓ | ✓ | ✓ |
| Résumé PDF download (synthetic scenario), print | ✓ | ✓ | ✓ |
| Keyboard link order (skip link, header, focus scroll) | ✓ | ✓ | skipped: see below |
| Responsive (320–1920 px), axe on every route | ✓ | ✓ | ✓ |

### Defects found and corrected

1. **Firefox: axe crashed the page.**
   - **Cause:** a Playwright-Firefox interaction. Once Playwright resolves a named region with
     `getByRole("region", { name })`, a later or earlier axe run in the same page crashes Firefox's content
     process. This was proven with a bisecting probe; axe alone and role queries alone never crash.
   - **Not a site defect.**
   - **Fix:** the résumé and contact axe checks now run in their own tests on a fresh page. Every assertion
     still runs.
2. **WebKit: Tab never reaches links.**
   - **Cause:** WebKit, like Safari's default settings, moves Tab only between buttons and form controls.
     On this machine no key moved focus to a link (Tab, Alt+Tab, Meta+Tab and Control+Tab were measured).
   - **Fix:** the four link-order keyboard tests skip WebKit with a documented reason (`helpers.ts`) and run
     in Chromium and Firefox. One of them had been passing in WebKit only because it never focused anything.
3. **WebKit: the particle backdrop failed.** The engine needs `OffscreenCanvas`, which this WebKit build lacks
   (Safari has it since 16.4). It logged error TSP-1101 and left a dead 300 × 150 canvas.
   - **Fix (`ParticlesBackground.tsx`):** the backdrop is left out where `OffscreenCanvas` is missing, exactly
     as it is for reduced motion.
   - **Test:** a new test checks that the backdrop is either running at full size or absent, in every engine.
4. **WebKit: the video page never finished loading.**
   - **Cause:** given the WebM source first, Playwright's Windows WebKit, which cannot handle WebM, never fires
     `load`. Minimal pages proved it: no source, or an MP4 source, load normally.
   - **Fix:** the synthetic recording now has an MP4 listed first, which is already the owner guide's rule
     (QA-05). All three engines then play it.
5. **Test reliability (hydration race):** in WebKit under load, two tests edited the page before React had
   hydrated it, and React then replaced their edits. One edited the card grid; the other was the long-content
   helper `addLongContentFixture`. Network idle had been used as a stand-in for hydration (QA-13). Both now wait
   for React's hydration marker on the element they edit. No assertion changed.

## 6. Static export prefetch (QA-01)

- **Failing requests:** for example `GET /projects/__next.projects.__PAGE__.txt?_rsc=…` and
  `/demos/__next.demos.__PAGE__.txt`. These are 404s on exports **built on Windows**.
- **Cause:** a Next.js 16.4.6 exporter bug. It builds segment paths with `path.relative`, which returns
  backslashes on Windows, so it writes `out/projects/__next.projects/__PAGE__.txt` (a folder) instead of the
  dotted file.
- **Navigation still works:** the client falls back to the full payload. Client navigation took 60–93 ms, and
  every navigation test passes in all engines.
- **Linux build:** built in Docker (`node:24-bookworm`: frozen install, content validation, `pnpm build`
  exit 0). It writes `out/projects/__next.projects.__PAGE__.txt`, has no nested `__next.*` folders, and the
  prefetch test **passes** (1 passed).
- **Production impact:** none if the site is built on Linux, as CI does. A Windows-built upload would add
  5–18 failing requests per page.
- **Resolution:** documented in `docs/DEPLOYMENT.md` ("Build on Linux"). The Windows expected-failure stays,
  because the bug is still real on Windows; no Next.js patch or upgrade was made for it.

## 7. Native media verification

Real synthetic media replaced the text stand-ins. The files are in `tests/fixtures/media/`, and the README
there has the reproduction recipe. They are copied only into temporary scenario folders, never into `public/`.

| File | Made with |
| --- | --- |
| `synthetic-recording.webm` | VP8, 4.2 s, recorded by Playwright's Chromium |
| `synthetic-recording.mp4` | H.264 Constrained Baseline, a keyframe every second, `faststart`, converted with Debian's ffmpeg in a throwaway container; no project dependency |
| `synthetic-recording.vtt` | Two captions |
| `synthetic-animation.gif` | Real 3-frame GIF89a, hand-written encoder |
| `synthetic-still.png` | The GIF's first frame |

The completed scenario lists the MP4 first and the WebM second, uses `hasAudio: false` (true for these silent
files) and adds an available GIF demonstration with a transcript.

**Verified in Chromium, Firefox and WebKit** (`media-playback.spec.ts`, new; `demos.spec.ts`):
- nothing autoplays on any page (no `autoplay` attribute, every player paused), and players declare `preload="metadata"`;
- the reported duration matches the content's `0:04`;
- play advances, pause holds the position, and a seek completes (the `seeked` event) at the target;
- the captions track loads its cues;
- the transcript heading is shown;
- the poster image decodes;
- the GIF shows its still until the visitor asks, then decodes at its configured size;
- a planned demonstration shows the honest placeholder and no player;
- a feature preview's "Watch this feature" link opens its demonstration;
- the lightbox opens, closes and restores focus.

**Limitations:**
- **Range requests:** the local preview server had no HTTP Range support (QA-09), so Chromium could not seek.
  It now answers `206 Partial Content` and `416` like a static host (`scripts/serve-static-export.ts`, with a
  new test).
- **WebM in Playwright WebKit:** the Windows build can't play WebM (`canPlayType` says "probably", then error 4
  or a stalled load). Real Safari decodes VP8 WebM on current macOS. MP4 first avoids the issue everywhere.
- **Seek flake fixed:** a seek on the original MP4 (one keyframe) occasionally took more than 5 s under load
  in WebKit. Re-encoding with a keyframe each second and waiting for `seeked` fixed it; see §13 for the
  repeated runs.
- **Codecs:** H.264 MP4 and VP8 WebM are covered. No audio track was tested, because the test recordings are silent.
- **No real recording:** no genuine ScriptBoard recording exists. All owner demonstrations stay `planned`.

## 8. Performance (lab measurements)

**Conditions:** Playwright Chromium on Windows 11 (32 cores), the local static server
(`serve-static-export.ts`, **no compression and no CDN**), cache disabled, owner content.

Each route was loaded at 1440 × 900 and 390 × 844, under two lab conditions:
- **Unthrottled:** localhost.
- **Throttled:** 4× CPU slowdown, 150 ms RTT, 1.6 Mbps down, applied through CDP (Lighthouse-style).

These are lab numbers from one machine, **not real-user field data or Core Web Vitals**.

| Measure | Result |
| --- | --- |
| Export size | 124 files; JS 821 KB raw / 259 KB gzip (25 chunks); CSS 40 KB / 9 KB; fonts 137 KB (2 WOFF2); HTML 527 KB / 101 KB; RSC payloads 756 KB / 183 KB; images 34 KB |
| Largest chunks (gzip) | 70 KB React DOM; 46 KB Next.js router runtime; 39 KB legacy polyfills (`noModule`: modern browsers never download them); 21 KB particle engine (Overview only) |
| Per page (uncompressed, as served locally) | 35–57 requests; 920–1,099 KB; JS 594–648 KB; CSS 41 KB; fonts 138 KB; images 0–23 KB |
| External requests | **0** on every route |
| FCP = LCP (text) | Unthrottled 56–588 ms; throttled 1,168–1,280 ms |
| Total blocking time | Unthrottled 0 ms; throttled 79–224 ms |
| CLS | 0 unthrottled everywhere. Throttled: **0.21 on the Overview at 1440 × 900**; ≤ 0.07 elsewhere |
| Client navigation | 60–93 ms from click to the new page |
| Images | Portrait 960 × 720 WebP (20 KB) shown at 229 × 299; logos 20 px SVG, lazy |

### Overview CLS 0.21

- **Measured cause:** the swap from the size-adjusted Arial fallback to Geist. The owner's headline wraps to
  3 lines in the fallback and 4 in Geist, while the introduction goes from 4 lines to 3. The hero grows 12 px,
  and the cards below shift.
- **When it happens:** on a first visit where the font arrives after first paint. It occurs at desktop-like
  speeds too (10 Mbps). At 1920 × 1080 the wrapping is identical, so there is no shift.
- **What doesn't fix it:** removing the Mono font preload (Mono is used only by code blocks) — measured,
  still 0.21.
- **What would fix it:** either option changes what visitors see, so neither was made.
  - `font-display: optional`: the first visit on a slow connection keeps the fallback font.
  - A hero layout change.
- **Owner decision:** recorded in `docs/DEPLOYMENT.md` §9.

**Other observations, not changed (no demonstrated defect):**
- The particle engine adds about 21 KB gzip to the Overview; it's the owner's choice.
- Geist Mono (about 70 KB) is preloaded on every page by the `geist` package, but only code blocks use it.
- Real hosting with compression will transfer roughly a third of the local byte counts.

## 9. Accessibility (target WCAG 2.2 AA)

**Automated:** axe (WCAG 2.2 A/AA tags) passes on every route in Chromium, Firefox and WebKit, with owner
content and both synthetic scenarios.

**Scripted keyboard walk** (Chromium and Firefox, every route, 1440 × 900 and 390 × 844, all three content
sets):
- **Covered:** the skip link, header and bottom navigation, project filters, feature tabs, video controls,
  table of contents, contact, evidence and résumé links, and the 404 actions.
- **Results:** every Tab stop has an accessible name, a visible focus indicator, and scrolls into view.
- **Reachability:** no visible interactive element is unreachable by keyboard. The non-selected feature tabs
  are reached with the arrow keys, as WAI-ARIA tabs require.
- **Headings:** exactly one h1 per page, with no skipped heading levels.

**Reduced motion:** with `prefers-reduced-motion: reduce`, no particle canvas renders and no CSS animation
runs.

**Zoom and reflow:**
- At 200% text size (root font size doubled at 1280 px), no route overflows horizontally or clips text.
- 320 px reflow passes on every route (responsive suite and scan).

**Touch targets:** all interactive targets are at least 44 px or covered by the card's stretched link. The
header and showcase-link fixes from REVAMP_04 hold.

**Other checks:**
- **Contrast:** checked by axe. Status badges carry text, not color alone.
- **Modal focus:** focus is restored after the lightbox in all engines.

**Limitations:**
- **No screen reader:** no genuine screen-reader session was run, because none can be operated in this
  environment.
- **WebKit link order:** keyboard link order in WebKit was not testable (§5).

Passing these checks does not by itself establish full WCAG 2.2 AA conformance.

## 10. Technology logo licensing

- **Two separate questions:** artwork copyright (MIT, CC BY, CC0, or brand-page terms) and trademark use (each
  brand's rules) are answered separately in `docs/design-v2/TECHNOLOGY_LOGOS.md`.
- **Completed:**
  - **MIT** (Storybook, FastAPI, JavaScript) requires the notice with every copy. The full license texts and
    copyright holders are now served in `public/images/technologies/LICENSES.txt`.
  - **CC BY 3.0** (HTML5, Git): the credits give the license URL and "Unmodified".
  - **Owners named:** the TypeScript, Tailwind CSS and Buildkite owners are named in the notice file.
  - **Vercel:** the required Next.js statement is unchanged and verbatim.
- **Link to the full texts:** the on-site credits point to `LICENSES.txt`.
- **Test:** a new test fails if a configured logo file is missing from `LICENSES.txt`.
- **All ten kept.**
  - **Next.js:** "truthfully describe" the technology.
  - **Tailwind CSS:** non-confusing references.
  - **Buildkite:** the mark is offered for small spaces.
  - **Storybook:** "feel free to use … websites".
  - **FastAPI:** MIT, with no logo rule.
- **Judgement calls:** Next.js, Tailwind CSS and Buildkite don't mention portfolios, so they remain owner
  judgement calls, each removable with one line.

## 11. Responsive verification

The Overview behavior you accepted is unchanged:
- **Fit with no scrolling:** 2560 × 1440, 1920 × 1080, 1680 × 1050 and 1600 × 900.
- **Scroll inside `main`:** 1536 × 864, 1440 × 900 and 1366 × 768. With owner content, `main` measures
  868 / 790 at 1440 × 900.

Both are asserted by `overview-dashboard.spec.ts` in all engines. Every route was scanned at 10 sizes from
320 × 700 to 2560 × 1440 in all three content sets. There was no overflow, element escaping the viewport,
broken image, unscrollable code or table, or missing focus indicator. The remaining scan hits are the
documented non-defects: stretched card links, and the decorative canvas under the tab bar. No layout change
was needed this phase.

## 12. Production security and privacy

A scan of the final owner export (124 files) found:
- no credentials, private keys, tokens or JWTs;
- no local paths or usernames;
- no fixture or synthetic content, placeholder markers or private evidence notes;
- no source maps and no development `/preview` route;
- no unsafe SVG content;
- no file that isn't from `public/` or the build;
- no external requests (tested on every route).

The only external links are the owner's GitHub, LinkedIn and email: none opens a new tab, and none uses plain
`http:`. The SVG safety validation and the private-evidence tests are unchanged and pass.

**CI** (`.github/workflows/quality.yml`): read-only permissions, actions pinned to commit SHAs,
`persist-credentials: false`, frozen lockfile and no secrets. **Recommendation, not applied:** add a
`pnpm audit` step so that policy item 4 is enforced automatically. A newly published advisory would then fail
CI.

**Hosting requirements:** headers, CSP, HSTS, Range, content types, 404 status and caching are in
`docs/DEPLOYMENT.md`. The recommended CSP (`script-src`/`style-src 'self' 'unsafe-inline'`, no
`unsafe-eval`, no external origins) was applied to every response in all three engines. All 15 routes
rendered and hydrated, client navigation worked, and **no CSP violation** was reported.

## 13. Automated test results (final)

Expected failure everywhere: the Windows prefetch test (QA-01), annotated with `test.fail` on Windows. It
passes outright on Linux (§6). It's counted below as passing, as Playwright reports it.

| Run (final code) | Exit | Result |
| --- | --- | --- |
| `pnpm check` (owner content) | **0** | Vitest **491 / 491** (48 files); Playwright **242 passed, 4 skipped**, plus the prefetch expected failure |
| `pnpm test:e2e:browsers` (owner) | **0** | **444 passed, 13 skipped**; prefetch expected failure in Firefox and WebKit |
| Completed scenario: Chromium desktop + phone | **0** | **250 passed** |
| Completed scenario: Firefox, WebKit, WebKit phone | **0** | **457 passed, 6 skipped** |
| Focused scenario: Chromium | **0** | **215 passed, 13 skipped** |
| Focused scenario: Firefox, WebKit, WebKit phone | **0** | **396 passed, 31 skipped** |
| `pnpm content:release-check` | 1 (expected) | 59 placeholders, 3 draft articles: identical to the baseline list |
| `pnpm audit` | **0** | No known vulnerabilities |
| Linux build (Docker) | **0** | Prefetch test 1 passed |

**Skips** (each has a reason in the test):
- **Owner content:** the lightbox tests (no real screenshot) and the preview-recording link (no recording),
  plus, in the browser run, the WebKit link-order tests.
- **Scenarios:** the WebKit link-order tests, and content-dependent tests where the focused launch has
  nothing to test.

**Intermittent failures under load:**
- **Firefox:** a `page.goto` waited more than 30 s for `load` on a looping test. It happened when Firefox and
  WebKit ran at the default 16 workers, and once when all five projects ran together. It didn't reproduce in
  16 isolated loads of the same page. The browser script is now capped at 6 workers. In 9 capped runs (5 of the
  completed scenario, 3 of the focused scenario, 1 with owner content), no Firefox test timed out.
- **WebKit:** a seek timed out in 2 runs before its fix (§7), and the long-content helper's hydration race
  failed in 1 run before its fix (§5). After the fixes, the last full scenario runs and the owner run passed.

**Changed tests** (none weakened):
- **Axe:** moved to its own tests for the résumé and contact pages (Firefox crash).
- **WebKit link order:** four link-order tests skip WebKit with a reason.
- **Hydration:** the grid test and `addLongContentFixture` now wait for real hydration.
- **Duration and sources:** the expected duration and sources match the real media.
- **New tests:**
  - `media-playback.spec.ts`;
  - Range requests;
  - the backdrop states;
  - logo-license completeness.

## 14. Final static export

Rebuilt from the authoritative owner content by the final `pnpm check`: **124 files** (123 + `LICENSES.txt`).
No synthetic or fixture file, no source maps, no development route. Owner `content/` and `public/` match the
intended checksums (37 files: the REVAMP_04 state plus `LICENSES.txt` and the refined credits) after every
scenario swap.

## 15. Remaining release blockers

`pnpm content:release-check` reports **59 placeholders and 3 draft articles**, unchanged from the baseline,
so the gate stays strict.

| Group | File and field | Count |
| --- | --- | --- |
| Projects and claim verification | `content/data/projects.yaml`: `projects[0].architecture` caption + 4 stage names/descriptions; `projects[0..2].claimStatus` | 12 |
| ScriptBoard case study | `content/case-studies/clipboard-security-sanitizer.md`: 9 "To be written" sections | 9 |
| Other case studies | `ai-resume-workspace.md` (5), `response-lab.md` (4) | 9 |
| Demonstrations | `content/data/demos.yaml`: `demos[0].summary`, `demos[0].walkthrough[0..2]`, `demos[1].summary`, `demos[2].summary` | 6 |
| Articles | `content/data/articles.yaml`: 3 summaries; Markdown sections 6 + 8 + 6; 3 drafts to publish or remove | 23 + 3 |
| Profile, metrics, experience, skills, contact | none (complete); truth review only | 0 |

Not gated, but needing the owner:
- **Portrait:** it's an illustrated avatar; confirm it's approved, or replace it.
- **Résumé PDF:** none is configured.
- **ScriptBoard screenshots:** none yet for the confirmed App UI and Sanitizer previews.
- **Recordings:** none; all demonstrations are planned.
- **Smart Paste and Favorites:** they stay `unconfirmed`. They were not found in the ScriptBoard source that
  was inspected.
- **Metrics:** all four are `reported`.
- **Contact links:** check that each opens correctly.
- **Logo judgement calls:** Next.js, Tailwind CSS and Buildkite.

## 16. Owner content checklist

`docs/CONTENT_COMPLETION_CHECKLIST.md` is now the prioritized release checklist, with the exact file and field
for every item above:
1. Release blockers.
2. Truth review.
3. Recommended assets.
4. Deployment.

`docs/OWNER_CONTENT_GUIDE.md` changes:
- the current state is updated;
- the stale 2026-12-01 inventory is replaced by a pointer to the checklist;
- steps for the new logo-license file and the cross-browser command are added.

All tasks are YAML, Markdown or `public/` files; no React component needs to change.

## 17. Deployment readiness

`docs/DEPLOYMENT.md` (new) covers:
- reproducible install;
- the Linux production build;
- host requirements: extensionless routes, the 404 status, Range, content types and HTTPS;
- the verified security headers and CSP;
- caching, custom domain and a post-deployment smoke test;
- open decisions: host, domain, logo judgement calls and the font-shift trade-off.

Nothing was deployed, and no host or domain was chosen.

## 18. Files modified

- **Dependencies:** `pnpm-lock.yaml` (cross-spawn, minimatch).
- **`package.json`:**
  - the `test:e2e` script names its two projects;
  - new `test:e2e:browsers` script;
  - no dependency changed.
- **Config:** `playwright.config.ts` (Firefox, WebKit and WebKit-phone projects; shared desktop-only list).
- **Source:**
  - `src/app/ParticlesBackground.tsx` (no backdrop without `OffscreenCanvas`);
  - `scripts/serve-static-export.ts` (HTTP Range).
- **Content:**
  - `content/data/skills.yaml` (`logoCredits` refined; skills unchanged);
  - `public/images/technologies/LICENSES.txt` (new).
- **Tests:**
  - new: `tests/e2e/media-playback.spec.ts`, `tests/fixtures/media/` (5 media files, generator, README);
  - changed: `tests/e2e/media-and-logos.spec.ts` (backdrop test), `helpers.ts`, `app-shell.spec.ts`,
    `application-window.spec.ts`, `layout-refinement.spec.ts`, `resume-contact.spec.ts`,
    `static-export-server.spec.ts`;
  - fixtures and unit tests: `tests/fixtures/completedContent.ts`, `tests/integration/resume.test.ts`,
    `src/app/contentScenarios.test.tsx`.
- **Docs:**
  - new: `docs/DEPLOYMENT.md`;
  - updated: `CONTENT_COMPLETION_CHECKLIST.md` (rewritten top half), `OWNER_CONTENT_GUIDE.md`,
    `DEPENDENCIES.md`, `design-v2/TECHNOLOGY_LOGOS.md`, `ACCEPTANCE_CRITERIA.md`,
    `design-v2/REVAMP_BUILD_ORDER.md`, `README.md`;
  - this report and `REVAMP_05_SOURCE_REVIEW.md`.
- **REVAMP_04 files (also uncommitted):** the logo, credits and fixture work reported in
  `REVAMP_04_REPORT.md`.

Temporary items, all removed:
- probe pages in `out/` (deleted, then the export was rebuilt);
- a temporary copy of the security scanner in `scripts/`;
- the Docker containers (`--rm`).

The `node:24-bookworm` image remains in the local Docker cache. Docker Desktop was started for the Linux build.

## 19. Review package

`docs/reviews/REVAMP_05_REVIEW.zip`. It contains:
- this report and `REVAMP_05_SOURCE_REVIEW.md`;
- `DEPLOYMENT.md`, the checklist, `DEPENDENCIES.md` and `TECHNOLOGY_LOGOS.md`;
- the measurement data (performance, accessibility, scan, security JSON);
- screenshots from `docs/screenshots/revamp-05/`: owner content, the two synthetic sets and the cross-browser
  set.

It excludes dependencies, build output, caches and private data.

## 20. Verdict

**Engineering: ready for release.** Dependencies are clean, every engine passes, media, accessibility,
security and the export are verified, and deployment is documented.

**Public release: not yet.** The owner must complete the 59 placeholders and 3 drafts, and approve the truth
review, before the release check exits 0 and deployment is authorized. REVAMP_05 stops here.

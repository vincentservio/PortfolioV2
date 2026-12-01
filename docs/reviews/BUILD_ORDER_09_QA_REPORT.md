# BUILD_ORDER_09 — Comprehensive quality assurance report

Independent QA review of the release candidate, 2026-11-26. Windows 11 Home 10.0.26200, Node.js 24.22.3 (pinned,
run through pnpm), pnpm 12.21.0, Playwright 1.65.1. Browser testing used the production static export served by
`pnpm serve:export` unless a section says otherwise. Nothing was committed, pushed or deployed, and BUILD_ORDER_10
was not started.

## 1. Executive summary and baseline

The release candidate is in good engineering condition. Every route, link, anchor, filter, navigation path and
404 behaved correctly in Chromium, Firefox and WebKit. No critical or high defects were found. Four medium
findings were reproduced: two were corrected in the application (captions rule, asset validation), one was a race
in a browser test (fixed in the test), and one is an upstream Next.js defect on Windows builds that the application
cannot fix (prefetch payload file names), now covered by a platform-aware regression test. The low findings were
corrected, documented or accepted with reasons.

**Baseline (verified before any change).**

| Command                          | Result                                                                                           | Exit |
| -------------------------------- | ------------------------------------------------------------------------------------------------ | ---- |
| `pnpm install --frozen-lockfile` | Lockfile up to date, nothing changed                                                             | 0    |
| `pnpm check`                     | 19 content files valid; 337 Vitest tests passed; static export built; 173 Playwright tests passed | 0    |
| `pnpm content:release-check`     | "Not ready for release: 119 placeholder values and 3 draft articles remain."                     | 1 (expected) |
| `pnpm audit`                     | No known vulnerabilities found                                                                   | 0    |

All six mandatory Overview containment targets (2560×1440, 1920×1080, 1680×1050, 1600×900, 1536×864, 1440×900)
passed in the baseline run, and again in every later run.

**CI review.** `.github/workflows/quality.yml` runs the same steps as `pnpm check` on Ubuntu 24.04 with a frozen
install, read-only permissions and SHA-pinned actions. Gaps (not changed in this phase; for BUILD_ORDER_10):

1. CI installs and tests Chromium only. Cross-browser coverage in this phase was manual (section 5).
2. CI does not run `pnpm content:release-check`, which is correct for development, but a deployment workflow must
   run it and must stop on a nonzero exit. A passing `pnpm check` or `pnpm build` is not release readiness.
3. The deployment export must be built on Linux (QA-01). CI already builds on Ubuntu; the new test in
   `static-export-server.spec.ts` will confirm the prefetch payload names there.

## 2. QA findings register

Severity follows the BUILD_ORDER_09 definitions. "Environment" marks tool or platform limits, not product defects.

| ID    | Severity | Feature                     | Summary                                                                                                   | Status                                    |
| ----- | -------- | --------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| QA-01 | Medium   | Static export, prefetch     | Segment prefetch payloads 404 on exports built on Windows (upstream Next.js 16.4.6 path bug)              | Documented; regression test; BUILD_ORDER_10 check |
| QA-02 | Medium   | Demonstration media schema  | A video with audio could be published with a transcript instead of synchronized captions                 | **Fixed**                                 |
| QA-03 | Medium   | Résumé and media assets     | Asset checks only tested that a path existed: a folder, an outside link or a renamed non-PDF passed        | **Fixed**                                 |
| QA-04 | Low      | GIF animation               | The still and the opened animation were shown together, so the image and its alt text appeared twice     | **Fixed**                                 |
| QA-05 | Low      | Video source order          | An engine that reports WebM support but cannot decode it stalls without falling back to the next source  | Guidance added (MP4 first)                |
| QA-06 | Low      | Desktop keyboard scrolling  | Before anything has focus, PageDown/Space do not scroll the desktop main region                           | Accepted limitation (justified)           |
| QA-07 | Low      | Project category filter     | The changed result list is not announced by a live region (the pressed state is)                         | Accepted limitation                       |
| QA-08 | Low      | Destination validator       | `https:/host` (one slash) and `mailto:` query parameters (`?bcc=`) are accepted                           | Accepted (not unsafe)                     |
| QA-09 | Low      | Local static test server    | No HTTP Range (206) support, which some media players expect                                             | Test-server limitation; host check        |
| QA-10 | Low      | Video error state           | If every video source fails, no visible message appears (native fallback text shows only without `<video>`) | Accepted limitation                    |
| QA-11 | Low      | Mobile header               | The name link in the phone header is 24 px tall: meets WCAG 2.5.8 (24 px), below the 44 px house target  | Accepted limitation                       |
| QA-12 | —        | Copy-lint test (BUILD_ORDER_08 fix) | Superseded by QA-14                                                                                | See QA-14                                 |
| QA-13 | Medium   | Test reliability (`application-window.spec.ts`) | The long-content fixture was added before React finished hydrating and could be removed by React | **Fixed** (test)                    |
| QA-14 | Low      | Test reliability (`copyLintRules.test.ts`) | Under heavy machine load the ESLint warm-up or a test exceeded its time limit                    | **Fixed** (time limits; assertions unchanged) |

### QA-13 — Hydration race in a shell test (Medium, test defect, fixed)

- **Reproduction:** during repeated runs (`--repeat-each=3`), "long content scrolls inside main while the header
  and footer stay put" failed 2 of 3 and then 3 of 3 times with `mainCanScroll` false; the same test had passed in
  the baseline.
- **Root cause:** the helper appended a 4000 px block as soon as the page fired `load`, into
  `main > div > :last-child`, which on `/projects` is the client-rendered `ProjectCatalog`. React removes a foreign
  node it finds while hydrating or re-rendering. Measured directly: with `load`, the block was gone in 8 of 8
  attempts; after `networkidle`, in 0 of 8. Whether hydration finished before `load` depended on machine load.
- **Correction:** wait for `networkidle`, then append to the route's first server-rendered element (replaced on
  navigation, never re-rendered by a client component), and wait until the block is attached. A first attempt that
  used the layout's container was rejected: that container survives client navigation, so the block leaked into
  the next page and broke the scroll-reset test. The assertions were not changed.
- **Verified:** `application-window.spec.ts` with `--repeat-each=10`: 90 of 90 passed.

### QA-14 — Copy-lint test time limits under load (Low, test defect, fixed)

- **Observation:** 1 failure in the first 10 repeated runs (right after a build) and 1 in the next 15 (the warm-up
  hook exceeded 30 s). Idle measurements of the first ESLint call: 2,686, 2,314, 2,120 and 2,264 ms; later calls
  38–61 ms. The failures coincided with heavy load from other processes on this workstation (the editor's language
  service and a running `next dev` server, which shares `.next/` with `pnpm build`).
- **Correction:** the suite now allows 90 s for the warm-up and 20 s per test, with a comment explaining why. The
  tests check which rules fire, not speed; no assertion changed.

### QA-01 — Prefetch payload 404s on Windows-built exports (Medium)

- **Reproduction:** `pnpm build` on Windows, `pnpm serve:export`, open `/`. The network log shows 404s such as
  `/projects/__next.projects.__PAGE__.txt` and `/projects/clipboard-security-sanitizer/__next.projects.$d$slug.__PAGE__.txt`
  (5–18 per page).
- **Expected:** every prefetch request is served.
- **Actual:** the export contains `out/projects/__next.projects/__PAGE__.txt` (a folder) instead of
  `out/projects/__next.projects.__PAGE__.txt` (a file).
- **Root cause (upstream):** the exporter (`node_modules/next/dist/export/index.js`) builds each segment path with
  `path.relative`, which returns backslashes on Windows, then calls the shared helper, which replaces only forward
  slashes:

  ```js
  // next/dist/shared/lib/segment-cache/segment-value-encoding.js
  function convertSegmentPathToStaticExportFilename(segmentPath) {
      return `__next${segmentPath.replace(/\//g, '.')}.txt`;
  }
  ```

  The client calls the same helper with a forward-slash path, so the names agree on Linux and macOS and differ only
  on Windows. Evidence, using Node's own `path.win32` and `path.posix` with the exporter's logic:

  ```
  win32  segmentPath: "/projects\\__PAGE__" -> written: …\projects\__next.projects\__PAGE__.txt
  posix  segmentPath: "/projects/__PAGE__"  -> written: /out/projects/__next.projects.__PAGE__.txt
  client requests: /projects/__next.projects.__PAGE__.txt
  ```

- **Impact:** navigation is unaffected. In all three engines, client-side navigation, the active state, back and
  forward worked (section 6); the router falls back to the full route payload. The cost is wasted requests and
  slower prefetch on Windows-built exports only. Trailing slashes and the test server are not involved: the file
  does not exist under the requested name.
- **Classification:** framework defect triggered by the build platform; not an application or test-server defect.
  `node_modules` was not patched and prefetch was not disabled.
- **Coverage:** `tests/e2e/static-export-server.spec.ts`, "exports segment prefetch payloads where the client
  requests them", marked `test.fail` on Windows only. On Windows it is an expected failure; on the Ubuntu CI it must
  pass, which verifies Linux builds. If a future Next.js fixes Windows, the expected failure turns into an error,
  prompting removal of the marker.
- **Remaining:** build the deployment export on Linux and confirm on the real host in BUILD_ORDER_10.

### QA-02 — Captions could be replaced by a transcript (Medium, fixed)

- **Reproduction:** a `demos.yaml` record with `media.type: video`, no `captions` and a `transcript` validated.
- **Expected:** prerecorded video with meaningful audio needs synchronized captions (WCAG 1.2.2); a transcript is
  not equivalent.
- **Root cause:** the rule was "captions or a transcript" for every video.
- **Correction** (`src/lib/content/schemas/demos.ts`): every video states `hasAudio`. With audio, captions are
  required; a silent recording may use captions or a transcript.

  ```ts
  hasAudio: z.boolean(),
  …
  if (demo.media?.type === "video" && demo.media.hasAudio && !demo.media.captions) {
    context.addIssue({ code: "custom", path: ["media", "captions"],
      message: "a video with audio needs synchronized captions (a transcript alone is not enough)" });
  }
  if (demo.media?.type === "video" && !demo.media.hasAudio && !demo.media.captions && !demo.transcript) {
    context.addIssue({ code: "custom", path: ["media", "captions"],
      message: "a silent video needs captions or a transcript" });
  }
  ```

- **Coverage:** `tests/integration/demos.test.ts` (audio needs captions even with a transcript; silent video
  accepts either; `hasAudio` is required). No current record is affected: all three demonstrations are planned.

### QA-03 — Asset validation accepted folders, outside links and renamed files (Medium, fixed)

- **Reproduction:** with `resumeFile: /resume/x.pdf`, a folder named `public/resume/x.pdf`, or an HTML file renamed
  to `x.pdf`, passed `pnpm content:validate` and the build, publishing a broken or wrong download.
- **Root cause:** `existsSync` only.
- **Correction:** `isPublicFile` in `src/lib/content/contentFiles.ts` resolves the real path and requires a regular
  file inside `public/` (used for the portrait, demonstration media and the résumé); `checkResumeFile` also requires
  the `%PDF-` signature.

  ```ts
  export function isPublicFile(publicPath: string): boolean {
    const filePath = path.join(PUBLIC_DIRECTORY, publicPath);
    if (!existsSync(filePath)) return false;
    const realFilePath = realpathSync(filePath);
    const realPublicDirectory = realpathSync(PUBLIC_DIRECTORY);
    return (
      realFilePath.startsWith(realPublicDirectory + path.sep) && statSync(realFilePath).isFile()
    );
  }
  ```

- **Limit:** the signature check catches a renamed file. It is not a structural or security validation of the PDF.
- **Coverage:** `tests/integration/resume.test.ts` creates real temporary files (a valid synthetic PDF, an HTML file
  named `.pdf`, a folder named `.pdf`), checks each and deletes them. A symbolic link leading outside `public/` was
  verified by code review only: creating links needs elevated rights on this Windows account.

### QA-04 — GIF still and animation shown together (Low, fixed)

- **Reproduction (synthetic GIF fixture):** open "Play the animation"; the still stays visible above the animation,
  and both images carry the same alt text.
- **Correction** (`DemoMedia.module.scss`, CSS only, no player):

  ```scss
  .animation:has(> .animationToggle[open]) > .image {
    display: none;
  }
  ```

- **Verified** in Chromium, Firefox and WebKit: closed → still only; opened → animation only; closed again → still.

## 3. Defects reproduced and corrected

Application: QA-02, QA-03 and QA-04 (section 2). Tests: QA-13 and QA-14. Files changed: `src/lib/content/schemas/demos.ts`,
`src/lib/content/contentFiles.ts`, `src/lib/content/loadContent.ts`,
`src/components/portfolio/DemoMedia/DemoMedia.tsx` (comment) and `DemoMedia.module.scss`; tests
`tests/integration/demos.test.ts`, `tests/integration/resume.test.ts`, `tests/integration/copyLintRules.test.ts`,
`tests/e2e/application-window.spec.ts`, `tests/e2e/static-export-server.spec.ts`,
`src/components/portfolio/DemoMedia/DemoMedia.test.tsx`; and documentation. QA-01 received a regression test and guidance; its cause is upstream.

## 4. Remaining defects and limitations by severity

- **Critical / High:** none.
- **Medium:** QA-01 (upstream; Linux builds expected correct, verified by CI test and BUILD_ORDER_10). QA-02,
  QA-03 and QA-13 are fixed.
- **Low:**
  - QA-05 — list MP4 (H.264/AAC) before WebM; documented in `CONTRIBUTING.md`.
  - QA-06 — the desktop main region scrolls by keyboard after the skip link (the first Tab stop), after any click,
    or once focus is inside the content; only a freshly loaded page with nothing focused ignores PageDown. Making
    main a permanent Tab stop or moving focus on load would add noise for every keyboard user; not changed.
  - QA-07 — adding a live "N projects shown" status would be new copy and behavior (a feature); left for the owner.
  - QA-08 — browsers normalize `https:/host` to `https://host/`; `mailto:` parameters are owner-authored. Not unsafe.
  - QA-09 — the production host must support Range requests (section 18).
  - QA-10 — a failed recording shows the poster and inert controls; validation guarantees the files exist.
  - QA-11 — meets WCAG 2.2 AA (24 px); the stretched name text cannot grow without a header redesign.
- **Environment limitations:** WebKit on Windows could not load any video (section 9); WebKit keyboard link
  traversal follows Safari's default "Tab reaches controls only" setting and macOS Option+Tab cannot be reproduced
  on Windows; no screen reader was available; Lighthouse is not installed (section 12); no real Safari, iOS or
  Android device was available.

## 5. Browser compatibility matrix

Windows 11 Home 10.0.26200. "WebKit" is Playwright's WebKit build for Windows. It is not Safari, and passing it does
not establish Safari compatibility.

| Feature                                               | Chromium 159.0.8154.6 | Google Chrome 157.0.8103.79 | Firefox 159.0 | WebKit 27.2 |
| ----------------------------------------------------- | --------------------- | --------------------------- | ------------- | ----------- |
| All 15 routes load, one h1, no console errors          | Pass                  | —                           | Pass          | Pass        |
| 5 unknown paths answer 404 with the custom page        | Pass                  | —                           | Pass          | Pass        |
| Internal links (15 targets) and fragment targets       | Pass                  | —                           | Pass          | Pass        |
| Client navigation, active state, back and forward      | Pass                  | —                           | Pass          | Pass        |
| Category filter (6 options, one pressed)               | Pass                  | —                           | Pass          | Pass        |
| Table-of-contents anchors scroll main (13 of 13)       | Pass                  | —                           | Pass          | Pass        |
| Keyboard Tab order, visible focus, never obscured      | Pass                  | —                           | Pass          | Not verifiable (see QA notes) |
| 200% zoom, 320 px reflow, 200% text                    | Pass                  | —                           | Pass          | Pass        |
| Print media layout (résumé, long fixture)              | Pass                  | —                           | Pass          | Pass        |
| Real PDF from print (Chromium only API)                | Pass, 9 A4 pages      | —                           | n/a           | n/a         |
| Résumé download by keyboard, bytes identical           | Pass                  | —                           | Pass          | Pass        |
| WebM (VP8/Opus) playback, progress, pause              | Pass                  | Pass                        | Pass          | Fails (engine, section 9) |
| MP4 (H.264/AAC) playback via source fallback           | Pass                  | Pass                        | Pass          | Not verifiable |
| Captions (WebVTT) load, 2 cues                         | Pass                  | Pass                        | Pass          | Pass        |
| Keyboard play (Tab to video, Space)                    | Pass                  | Pass                        | Pass          | Not verifiable |
| GIF: still first, opens on request, reduced motion     | Pass                  | Pass                        | Pass          | Pass        |

## 6. Functional verification

Scripted audit (`qa-functional`, run per engine against the static export at 1440×900):

- Routes: `/`, `/projects`, the 3 case studies, `/demos`, the 3 demonstrations, `/writing`, the 3 articles,
  `/resume`, `/contact` — each 200, 200 again after reload, exactly one h1, no console errors other than the QA-01
  prefetch 404s, no unnamed links or buttons, no `javascript:`/`data:`/protocol-relative hrefs.
- Unknown: `/nope`, `/projects/nope`, `/demos/nope`, `/writing/nope`, `/projects/clipboard-security-sanitizer/extra`
  → 404 with the custom "Page not found" page.
- All 15 distinct internal destinations answer 200; every fragment link has a target on its page.
- Navigation through the header (Case Studies → Demos → Writing → Résumé → Overview) stayed client-side (a window
  marker survived), the correct tab was `aria-current` each time, and back, back, forward returned
  `/resume`, `/writing`, `/resume` with matching active tabs.
- Filters: All shows the featured project and 2 cards; Security shows only the featured project (correct: it is the
  only Security project); every option leaves exactly one button pressed.
- Intentional unavailable states (no recording, no PDF, social links not set) render as text, never as links or
  players. No fake playback, download, contact or repository action exists.

## 7. Responsive and Overview containment

- Overview containment: the 6 mandatory sizes pass in every `pnpm check` run and in 3 repeated runs (section 15);
  1366×768 scrolls inside main as accepted.
- No horizontal overflow on any public page at 320, 375, 390, 640, 768, 1024, 1280, 1366, 1440, 1536 and 1920 px
  (`responsive.spec.ts`).
- Long-content fixtures (a 98-character project name, a 14-sentence summary, a 250-character repository URL, ten
  long employment records) at 320, 390 and 1440 px on `/`, `/projects`, the case study, `/resume` and a demonstration:
  no page overflow, no element wider than the viewport. Evidence:
  `docs/screenshots/build-order-09/synthetic-fixtures/long-project-card-390x844.png`.
- Desktop shell: header 0–65 and footer 855–900 at 1440×900 on every route, including while scrolled; short windows
  and 200% zoom fall back to page scrolling (`application-window.spec.ts`).
- All fixtures were removed and `content/` restored; all 25 content files match their SHA-256 checksums from before
  the tests.

## 8. Accessibility

Target WCAG 2.2 AA. Automated axe scans (existing suite) pass on every route and the 404. Manual-style checks
(`qa-a11y`, Chromium and Firefox; WebKit where possible):

| Check                                   | Result                                                                                                     |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Heading order                            | h1 first on every page; no skipped levels (for example `/resume`: 1 2 3 3 2 3 3 3 3 3 2 3 2)              |
| Landmarks                                | One main, one header, one footer, every nav named; `lang="en"`                                            |
| Skip link                                | First Tab stop on every page; moves focus to main; PageDown then scrolls main (2031 px)                    |
| Keyboard order and focus                 | 10–23 stops per page; every stop has the 2 px focus outline, is on screen and is never under the fixed header or footer |
| Focus in the desktop scroll region       | Focused items in main are scrolled into view (also `application-window.spec.ts`)                         |
| Filter semantics                         | A named group of toggle buttons with `aria-pressed`; QA-07 noted                                           |
| Anchors                                  | Native fragment links; 13 of 13 targets scroll into view inside main                                       |
| Status labels                            | Badges always carry text; color is never the only signal (component tests)                                |
| Contrast                                 | axe color-contrast passes; print uses dark text on white                                                   |
| Mobile navigation clearance              | The tab bar never covers the end of a page at 390, 320, 720×450 and 640×360                               |
| Touch targets (390 px)                   | All at least 24 px; under 44 px: the skip link (40 px tall), the header name link (24 px, QA-11), inline card title links whose stretched area covers the whole card |
| Code blocks                              | Focusable scroll regions with an accessible name (existing tests)                                         |
| Reduced motion                           | `_reset.scss` removes transitions and smooth scrolling; GIFs never start on their own                     |
| 200% zoom / 320 px reflow                | No horizontal overflow on any route at 720×450, 640×360 and 320×640                                       |
| 200% text size (1440×900)                | No overflow, nothing clipped in the header (it grows to 121 px); main scrolls                             |
| Media                                    | Native controls, named player, captions track, no autoplay; GIF alt text, still first                     |
| 404 recovery                             | Two named actions; axe clean                                                                              |

**Limits.** No screen reader (NVDA, JAWS, VoiceOver, TalkBack) was available, so announcements were inferred from
the accessibility tree and roles, not heard. These results do not establish full WCAG conformance.

## 9. Video, captions and GIF

Synthetic, clearly labelled, test-only media, created without FFmpeg: a 3-second canvas animation with a 440 Hz
tone recorded by Google Chrome's MediaRecorder as WebM (VP8/Opus, 78,988 bytes) and MP4 (H.264/AAC, 70,106 bytes);
a hand-written WebVTT file; a PNG poster and an animated GIF with a still, encoded by a QA script. They were placed
in `public/` only for the fixture builds and removed afterwards.

| Check                                    | Chromium | Chrome | Firefox | WebKit (Windows) |
| ---------------------------------------- | -------- | ------ | ------- | ---------------- |
| No autoplay; paused on load              | Yes      | Yes    | Yes     | Yes              |
| `preload="metadata"`; poster shown       | Yes      | Yes    | Yes     | Poster only      |
| Source chosen                            | WebM     | WebM   | WebM    | WebM, stalls (readyState 0, no error) |
| Playback progress after play (1.5 s)     | 1.44 s   | 1.45 s | 1.35 s  | 0 (never loads)  |
| Pause                                    | Yes      | Yes    | Yes     | —                |
| Keyboard: Tab to video, Space plays      | Yes      | Yes    | Yes     | —                |
| WebM blocked → MP4 fallback               | Yes      | Yes    | Yes (plays; duration shown as 0.099 s) | Not testable |
| Captions: 2 cues, kind captions, en      | Yes      | Yes    | Yes     | Yes              |
| Mobile 390 px: 358×201, 16:9, no overflow | Yes     | Yes    | Yes     | —                |
| GIF not requested until opened           | Yes      | Yes    | Yes     | Yes              |
| GIF opened by keyboard (Enter on summary) | Yes     | Yes    | Yes     | Yes              |
| Reduced motion: still first, no animation | Yes     | Yes    | Yes     | Yes              |
| Stable size (width/height attributes)     | Yes     | Yes    | Yes     | Yes              |

Format and environment limits (not application defects):

- **WebKit on Windows** reports WebM as playable but never loads it; on a bare test page outside the application
  the MP4 reached `loadedmetadata` while the WebM produced no event at all. Its media requests also bypass
  Playwright's network layer, so the fallback could not be forced. A range-capable server made no difference.
  Safari on macOS and iOS must be tested on real devices before recordings are published (QA-05 guidance: MP4 first).
- **Firefox** reported a 0.099 s duration for the MP4 fixture. MediaRecorder writes fragmented MP4 without a total
  duration; real recordings exported by an editor will carry one. Playback itself progressed normally.
- Playwright's Chromium build played H.264 in this version; that is not guaranteed for every Chromium build.

Evidence: `docs/screenshots/build-order-09/synthetic-fixtures/` (video and GIF pages; every title on those pages
reads "SYNTHETIC QA FIXTURE").

## 10. PDF validation, download and print

- **Validator:** QA-03 (regular file inside `public/`, `%PDF-` signature; schema limits the path to
  `/resume/<kebab-case>.pdf`). Malformed paths rejected by the schema: `/resume/../secret.pdf`,
  `/resume/%2e%2e%2fsecret.pdf`, `/resume/a.pdf.exe`, `/resume/a.PDF`, `/resume//a.pdf`.
- **Download:** a synthetic PDF (Chromium-generated, 42,450 bytes, labelled "SYNTHETIC QA FIXTURE, not a real
  résumé") was configured temporarily. Activated with the keyboard (focus, Enter) on `/resume` and `/contact` in
  Chromium, Firefox and WebKit: 6 of 6 downloads saved with the expected name and bytes identical to the fixture
  (SHA-256 `47a9c4daa635c6db…`). The link is a plain anchor with the `download` attribute.
- **Print (ten long synthetic positions):** in all three engines under print media the header, footer and actions
  are hidden, main is not clipped (`overflow: visible`, full height), no element in main is clipped, the background
  is white and text `#111`, body text is 12 px, and all 10 positions are present. Chromium's print-to-PDF produced
  9 A4 pages; decompressing each page's content stream showed text on every page (543 to 1,878 text operations per
  page), so there are no blank pages. The skip link stays above the page edge and does not print.
- **Not tested:** the owner's genuine résumé PDF, which does not exist yet.

## 11. Security and privacy

| Area                          | Probe (benign values)                                                                                                     | Result |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------ |
| External destinations         | `javascript:` (any case, leading space), `data:`, `vbscript:`, `//host`, `http://`, credentials in URL, multi-recipient and empty or malformed `mailto:` | All rejected |
| Internal paths                | `//host`, `/\host`, `\\server\share`, `/../`, `/%2e%2e/`, relative paths, query or fragment                              | All rejected; `/%5Chost` accepted but stays a same-origin path |
| Media paths                   | `%2e%2e`, `..`, spaces, query strings, uppercase, remote URLs, wrong folder or extension                                   | All rejected |
| Markdown                      | `javascript:`/`data:`/protocol-relative links (inline, autolink, padded, upper case), images                              | All reported by the build check |
| Raw HTML in Markdown          | `<script>`, `onerror`                                                                                                     | Never rendered (`skipHtml`; existing component test) |
| Slugs                         | Unknown project, demo and article slugs; invalid associations                                                            | 404; release gate and content validation reject unknown references |
| Private evidence              | `evidenceNote` values                                                                                                     | Absent from every exported file (existing projection test and export scan) |

**Export inspection** (`out/`, 101 files, 2.1 MB, after a clean build): no local filesystem paths (the only
`node_modules` string is the bundler's `/ROOT/` placeholder), no email address, no `evidenceNote`, no raw
`[PLACEHOLDER:` markers, no fixtures, no review artifacts, no source maps, no `/preview` route
(`page.dev.tsx` is never exported). The export intentionally contains placeholder descriptions and three draft
articles: it is a development export, not a release-authorized one (section 16).

`pnpm audit`: no known vulnerabilities. A clean audit covers published advisories for installed packages only; it
does not establish that the application is secure.

## 12. Performance

Lab measurements on localhost with Chromium 159 at 1440×900, no network or CPU throttling, and no compression (the
test server sends files uncompressed). They are not real-user or Core Web Vitals field data, and Lighthouse is not
installed (no application dependency was added for it).

| Route                       | Requests | JS files / KB | CSS KB | Fonts KB | Total KB | LCP ms | CLS | Long tasks |
| --------------------------- | -------- | ------------- | ------ | -------- | -------- | ------ | --- | ---------- |
| `/`                         | 45       | 7 / 476       | 32     | 138      | 867      | 304    | 0   | 0          |
| `/projects`                 | 46       | 8 / 478       | 32     | 138      | 850      | 88     | 0   | 0          |
| Case study                  | 36       | 7 / 476       | 32     | 138      | 813      | 76     | 0   | 0          |
| `/demos`                    | 42       | 7 / 476       | 32     | 138      | 824      | 84     | 0   | 0          |
| Demonstration               | 36       | 7 / 476       | 32     | 138      | 789      | 96     | 0   | 0          |
| `/writing`                  | 42       | 7 / 476       | 32     | 138      | 822      | 88     | 0   | 0          |
| Article                     | 33       | 7 / 476       | 32     | 138      | 778      | 88     | 0   | 0          |
| `/resume`                   | 33       | 7 / 476       | 32     | 138      | 779      | 72     | 0   | 0          |
| `/contact`                  | 33       | 7 / 476       | 32     | 138      | 773      | 76     | 0   | 0          |

- All JavaScript on disk: 10 chunks, about 600 KB raw, about 180 KB gzipped; the three largest are the React and
  Next.js runtime (70, 45 and 38 KB gzipped). No chunk contains react-markdown, remark, micromark, Zod or YAML:
  Markdown rendering and validation stay on the server. Lucide (26 KB) serves the navigation icons.
- Only two client components hydrate: `PrimaryNavigation` (`usePathname`) and `ProjectCatalog` (`useState`).
- No media requests on any page with the real content. With the fixture, the demonstration page requested the video
  once (`preload="metadata"`) before play, and catalog cards never render a video element (poster only).
- No layout shift and no long tasks on any route. The only failed requests are the QA-01 prefetch payloads.

## 13. Static prefetch investigation

See QA-01. Summary: the client requests `/<route>/__next.<segments joined with dots>.txt`; Next.js 16.4.6 writes
that name on POSIX but a nested `__next.<segment>/__PAGE__.txt` on Windows because of a backslash in a path it
builds with `path.relative`. The corresponding file therefore does not exist in a Windows-built `out/`. The test
server resolves files correctly (it serves the nested files at their real paths); trailing slashes are irrelevant;
navigation stays correct. It is a framework defect that depends on the build platform. No production host was
configured. Required in BUILD_ORDER_10: build on Linux and confirm on the host that these requests answer 200.

## 14. Source standards assessment

Read-only review of routes, components, `src/lib/content/` and scripts, plus mechanical checks:

- Smart and dumb separation holds: content is loaded only in routes and the layout; components receive props.
- Two client components, two hooks (`usePathname`, `useState`); no `useEffect`.
- No `style` props, no `any`, no `@ts-ignore`, no non-null assertions in source, no `dangerouslySetInnerHTML`; two
  justified eslint-disable comments (native `<track>` that the rule cannot see; focusable code blocks).
- Strict TypeScript; SCSS Modules with colors only in `_vars.scss`; short-form copy in YAML (ESLint enforces it).
- Content modules after the BUILD_ORDER_08 split: one-way dependencies (`releaseChecks` → loaders → `contentFiles`;
  schema modules depend only on `shared` and `routes`), no cycles (`import/no-cycle`, `moduleOrganization.test.ts`).
  `isPublicFile` was placed in `contentFiles.ts`, next to `PUBLIC_DIRECTORY`, so no new module or coupling was added.
- Largest source file: `loadContent.ts`, 298 lines. Nothing was reorganized in this phase.
- Date validation: `present` is accepted only as an employment `end` (start dates and qualification dates accept
  `YYYY-MM`/`YYYY` or a placeholder only), and an end before its start is rejected.

## 15. Commands, counts and exit statuses

**Final run (after all corrections), in order:**

| Command                                                                                              | Result                                                                                      | Exit |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---- |
| `pnpm install --frozen-lockfile`                                                                     | Lockfile up to date (baseline run; no dependency changed afterwards)                       | 0    |
| `pnpm check`                                                                                          | 19 content files valid; format, lint, styles, types pass; **342 Vitest tests passed** (42 files); export built; **174 Playwright tests passed** | 0 |
| `pnpm content:release-check`                                                                          | "Not ready for release: 119 placeholder values and 3 draft articles remain."               | 1 (expected) |
| `pnpm audit`                                                                                          | No known vulnerabilities found                                                              | 0    |

A first final `pnpm check` stopped at `prettier --check` (exit 1) because `src/lib/content/contentFiles.ts` had not
been formatted after the QA-03 change; it was formatted and the complete suite above was run again.

**Test count changes:** Vitest 337 → 342 (captions rule: one test replaced by three; résumé file checks: three new
tests against real temporary files). Playwright 173 → 174 (the QA-01 prefetch test; on Windows it is an expected
failure and counts as passed). No test was removed, skipped or weakened.

**Stability runs:**

| Command                                                                                                         | Result                                   |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `vitest run` (full suite) × 3                                                                                    | 342 / 342 each time                      |
| `vitest run tests/integration/copyLintRules.test.ts`: 10 + 15 runs before QA-14, then 1 + 5 runs after           | Before: 23 passed, 2 failed (QA-14); after: 6 of 6 passed |
| `playwright test tests/e2e/application-window.spec.ts --repeat-each=10` (after QA-13)                           | 90 / 90                                  |
| `playwright test` overview-dashboard, application-window and layout-refinement specs `--repeat-each=3` (final)  | 135 / 135                                |

**Cleanup verified:** `public/` does not exist; all 25 content files match the SHA-256 checksums taken before any
fixture was applied; the final `out/` (101 files) contains no fixture, synthetic media, `evidenceNote`, raw
placeholder marker or local path. Review artifacts are only in `docs/` (screenshots of synthetic fixtures in
`docs/screenshots/build-order-09/synthetic-fixtures/`, every title labelled "SYNTHETIC QA FIXTURE"). No production
screen changed during QA (the only visual correction, QA-04, applies to GIF media, which no real record has yet),
so the BUILD_ORDER_08 screenshots and contact sheets remain current.

## 16. Dependency audit

`pnpm audit` exit 0, "No known vulnerabilities found", in the baseline and the final run. No dependency was added,
removed or updated; `pnpm install --frozen-lockfile` changed nothing. Firefox 159.0 and WebKit 27.2 browser binaries
were downloaded with the pinned Playwright (`pnpm exec playwright install firefox webkit`); they are tooling, not
project dependencies.

**Update, 2026-12-01 (SECURITY_PATCH_01).** The results above were correct for BUILD_ORDER_09. GitHub has since
published a critical advisory for `cross-spawn` 7.0.6, which ESLint uses (GHSA-ghv9-86vm-4v8m, CVE-2026-137199), so
`pnpm audit` now exits 1. Two more advisories, which `pnpm audit` does not report yet, also affect 7.0.6. One of
them, rated high, still affects 7.1.0. **This is an open critical dependency finding.** The recommended version is
7.1.2, but `minimumReleaseAge` blocks it until 2026-12-06 03:57:01 UTC. No dependency or policy was changed. See
"Open security advisories" in `docs/DEPENDENCIES.md`.

## 17. Release-blocker inventory

Owner-supplied content, not engineering defects. From `pnpm content:release-check` (exit 1):

| File                                         | Unresolved                                                    |
| -------------------------------------------- | ------------------------------------------------------------- |
| `content/data/experience.yaml`               | 16 placeholders (roles, organizations, dates, summaries)      |
| `content/data/skills.yaml`                   | 12 placeholders                                               |
| `content/data/projects.yaml`                 | 12 placeholders, including claim status                      |
| `content/data/metrics.yaml`                  | 12 placeholders, including 4 claim statuses                   |
| `content/case-studies/clipboard-security-sanitizer.md` | 11 placeholder lines                                |
| `content/data/profile.yaml`                  | 9 placeholders (name, headline, introduction, portrait …)     |
| `content/articles/security-critical-sanitizer-testing.md` | 8 placeholder lines                              |
| `content/data/demos.yaml`                    | 6 placeholders (summaries and walkthrough steps)              |
| `content/articles/utf8-boundary-failures.md` | 6 placeholder lines                                           |
| `content/articles/golden-regression-testing.md` | 6 placeholder lines                                        |
| `content/case-studies/ai-resume-workspace.md` | 5 placeholder lines                                          |
| `content/case-studies/response-lab.md`       | 4 placeholder lines                                           |
| `content/data/articles.yaml`                 | 3 placeholders and 3 draft articles                           |
| `content/data/socials.yaml`                  | 3 placeholder destinations                                    |
| `content/data/qualifications.yaml`           | 3 placeholders                                                |
| `content/copy/common.yaml`                   | 3 placeholders                                                |
| **Total**                                    | **119 placeholders, 3 drafts**                                |

Also required from the owner before a public release: genuine recordings (with `hasAudio`, captions where they have
audio), a real résumé PDF if one is offered, the required real portrait, real contact destinations, and claims with
owner-approved evidence (`docs/CLAIMS_LEDGER.md`).

**Release gate tested both ways** with a synthetic, fully completed copy of the content in a scratch folder (the
owner's files were only read; their checksums were unchanged afterwards):

| Case                                        | Result                                                          |
| ------------------------------------------- | --------------------------------------------------------------- |
| Completed synthetic content                 | Accepted, exit 0                                                |
| One placeholder left in `profile.yaml`      | Rejected, exit 1, names the field                               |
| One draft article                           | Rejected, exit 1, names the article                             |
| One placeholder line in a case study        | Rejected, exit 1, names the file and line                       |
| A claim still marked placeholder            | Rejected, exit 1                                                |
| An unsafe `javascript:` social link         | Rejected, exit 1 (schema)                                       |
| A demonstration naming an unknown project   | Rejected, exit 1 (reference check)                              |

## 18. Required BUILD_ORDER_10 hosting checks

1. Build the deployment export on Linux; confirm the QA-01 test passes there and that
   `/<route>/__next.<segment>.__PAGE__.txt` requests answer 200 on the host.
2. Serve `out/404.html` with HTTP status 404 for unknown paths, including unknown project, demo and article slugs.
3. Map extensionless paths to `<route>.html` (or equivalent) and decide on trailing-slash behavior consistently.
4. Serve correct MIME types, including `text/vtt` for captions, `video/mp4`, `video/webm` and `application/pdf`.
5. Support HTTP Range requests (206) for video (QA-09); test playback on real Safari (macOS and iOS) and on Android.
6. Enable compression (gzip or Brotli) and long-lived caching for hashed `/_next/static/` files only.
7. Run `pnpm content:release-check` in the deployment workflow and stop on a nonzero exit.
8. Re-run the export scan (section 11) on the deployed files.

## 19. Acceptance criteria

| Criterion                                                    | Assessment |
| ------------------------------------------------------------ | ---------- |
| All existing core functionality works                        | Met (sections 6, 9, 10) |
| No unresolved critical or high application defects          | Met |
| Medium defects corrected or justified                        | Met: QA-02 and QA-03 fixed; QA-01 upstream, tested and documented |
| Six Overview containment targets pass                        | Met |
| Desktop and mobile scrolling correct                         | Met |
| Supported browser verification documented                    | Met, with the WebKit-on-Windows limits stated |
| Accessibility automated and manual checks completed          | Met; no screen reader available |
| Media and PDF tested with fixtures                           | Met; WebKit video not verifiable |
| Private evidence protected                                   | Met |
| Static export succeeds                                       | Met |
| Engineering standards preserved                              | Met |
| Full quality suite passes                                    | Met (section 15) |
| Release validation rejects unresolved content                | Met (and accepts completed content) |
| Limitations classified and documented                        | Met (section 4) |

## 20. Verdicts

**Engineering verdict: PASS.** No known critical or high defects remain; the medium findings are fixed or traced to
an upstream cause with a regression test; the full suite passes.

**Public release readiness: NOT READY.** 119 placeholders and 3 draft articles remain, there are no real recordings,
résumé or contact destinations, claims are unverified, Safari and real devices are untested, and the production
host has not been configured or verified. An engineering PASS is not authorization to deploy.

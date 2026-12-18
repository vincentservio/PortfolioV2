# REVAMP_07.2 — Targeted keyboard correction

**Date:** 2026-12-17. **Branch:** `resume_techskills`, HEAD `f5ad6c1`. Nothing was committed, pushed, merged or
deployed. ScriptBoard was not touched. No dependencies were added. No professional content changed. The REVAMP_07.1
visual design passed independent review and is **accepted**. This correction does not change it.

## 1. Reproduction

Each topic button is its own Tab stop, so the focused button can differ from the selected one. The sequences
were run in Chromium against the static export as it was before the correction:

| Sequence                                               | Expected                   | Actual (before)            |
| ------------------------------------------------------ | -------------------------- | -------------------------- |
| Activate Highlights, Tab to Frontend, ArrowRight       | Architecture               | Frontend                   |
| Activate Team, Shift+Tab to Analytics, ArrowLeft       | AI                         | Analytics                  |
| Highlights selected, focus Architecture, ArrowDown     | Analytics                  | DevOps                     |
| Frontend selected, focus DevOps, ArrowUp               | Highlights                 | AI                         |

In every case the target was computed from the **selected** button. The reached button was then focused and
selected, so the key appeared to do nothing, or jumped to the wrong topic.

## 2. Root cause

`handleKeyDown` passed `selectedIndex` (derived from `selectedId`) to `findGridIndexForKey`, instead of the index
of the button that received the key. `gridKeyboard.ts` was correct.

## 3. Regression tests, failing before the correction

Seven Vitest tests were added in `TopicSwitcher.test.tsx` (focus is moved without choosing, as Tab and
Shift+Tab do). Before the correction, five failed, each with the value the old code gives when it starts from the
selected index:

| Test                                         | Expected focus | Received (before) |
| -------------------------------------------- | -------------- | ----------------- |
| Tab then ArrowRight                          | Topic 2        | Topic 1           |
| Shift+Tab then ArrowLeft                     | Topic 5        | Topic 6           |
| ArrowDown and ArrowUp from unselected button | Topic 6        | Topic 4           |
| Wraparound, four columns                     | Topic 0        | Topic 1           |
| Two columns (enlarged text)                  | Topic 5        | Topic 2           |

The two-column case returned Topic 2 rather than Topic 4, so the column count was read correctly and only the
starting index was wrong. Home and End, and Enter and Space, passed before and after: they don't depend on the
starting index.

Two browser tests were added in `tests/e2e/practice-topics.spec.ts` (real Tab, Shift+Tab and arrow presses):
"the arrow keys move from the focused button, not the selected one", and "with 200 % text the arrow keys follow
two columns from the focused button". The second asserts that the layout really has two columns first. Against
the export from before the correction, both failed in Chromium, Firefox and WebKit, at the destination
assertion. After the correction they pass in all three.

The first version of the browser test activated topics with a mouse click. WebKit, like Safari, does not focus a
clicked button, so Shift+Tab started from elsewhere and the test failed in WebKit for a reason unrelated to the
defect. The test now activates with focus and Enter, as a keyboard user would. This was re-verified against the
old export (fails in all three engines) and the new one (passes in all three). No existing assertion was changed.

## 4. Implementation

`src/components/ui/TopicSwitcher/TopicSwitcher.tsx` only:

```diff
-  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
+  // Every button is its own Tab stop, so the focused button (the one pressed on,
+  // at focusedIndex) need not be the selected one: the keys move from it.
+  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, focusedIndex: number) {
     const targetIndex = findGridIndexForKey(
       event.key,
-      selectedIndex,
+      focusedIndex,
...
-        {topics.map((topic) => {
+        {topics.map((topic, index) => {
...
-              onKeyDown={handleKeyDown}
+              onKeyDown={(event) => handleKeyDown(event, index)}
```

The fix passes each button's existing mapped index into the handler. It adds no state, hook, dependency or DOM
measurement of focus, and no second keyboard helper. `findGridIndexForKey` is unchanged. `selectedId` still
alone decides the shown topic, the `aria-pressed` state and the region name. Columns are still read from the
stylesheet's grid, as before. Enter and Space remain native button activation.

## 5. Files modified

- `src/components/ui/TopicSwitcher/TopicSwitcher.tsx`: the correction.
- `src/components/ui/TopicSwitcher/TopicSwitcher.test.tsx`: seven regression tests.
- `tests/e2e/practice-topics.spec.ts`: two browser regression tests and an `activate` helper.
- `docs/ACCEPTANCE_CRITERIA.md`: REVAMP_07.1 visual design marked accepted, and a REVAMP_07.2 section added.
- `docs/COMPONENT_INVENTORY.md`: the TopicSwitcher row says the keys move from the focused button.
- `docs/reviews/REVAMP_07_1_REPORT.md`: acceptance and a pointer to this report.
- `docs/reviews/REVAMP_07_2_REPORT.md`: this report.

## 6. Final test results

| Command                      | Exit | Result (previous)                                       |
| ---------------------------- | ---- | ------------------------------------------------------- |
| `pnpm content:validate`      | 0    | 20 files valid, 59 placeholders                         |
| `pnpm check`                 | 0    | Vitest **619 / 619** (612); Playwright **292 passed, 4 skipped** (290 / 4) |
| `pnpm test:e2e:browsers`     | 0    | **539 passed, 14 skipped** (535 / 14)                   |
| `pnpm audit`                 | 0    | No known vulnerabilities                                |
| `pnpm content:release-check` | 1    | 59 placeholders, 3 drafts (unchanged, expected)         |

The new totals are the previous ones plus the new tests: 7 in Vitest, 2 in Chromium, and 2 each in Firefox and
WebKit. A first three-browser run failed one test, the WebKit click-focus issue described in section 3. After
the test was fixed, the complete sequence of all five commands was rerun cleanly and produced the results above.

## 7. Visual regression

The exports from before and after the correction were served side by side and captured with reduced motion
in Chromium. The captures were the Overview, contact, the full résumé page, the practices card in each of the
eight topics, and the practices card with keyboard focus on an unselected button. They were taken at 320, 390,
768, 1024, 1280, 1366, 1440 and 1920 px.

- **96 of 96 screenshots byte-identical.**
- Topic geometry (card size, every button, every shown row, relative to the card) is identical before and after
  at all 8 widths, with 0 px drift across the eight topics.
- So card dimensions, button positions, illustrations, typography, spacing, selected styling, the default
  selection, professional content and the Overview layout are unchanged. The existing stability tests in
  `practice-topics.spec.ts` pass in three engines.
- `content/` and `public/` were not touched in this correction. The design reference files are byte-identical.

## 8. Remaining limitations

- WebKit is Playwright's build, not Safari.
- Manual screen-reader testing was not done.
- In jsdom the two-column case is simulated with an inline `grid-template-columns`. The real two-column
  layout is covered by the 200 % browser test.
- The REVAMP_07.1 owner content decisions and the existing release blockers (59 placeholders, 3 drafts) are
  unchanged.

## 9. Git status

Branch `resume_techskills`, HEAD `f5ad6c1`, all work uncommitted. The REVAMP_07.1 changes are preserved. This
correction adds only the files in section 5.

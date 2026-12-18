// Prints the résumé to real Chromium Letter PDFs, for print QA (REVAMP_07.1).
//
//   pnpm build
//   pnpm serve:export            (in a second terminal; serves out/ on port 3100)
//   pnpm qa:resume-print         (or: pnpm qa:resume-print --url http://localhost:3100)
//
// It writes two PDFs to test-results/resume-print/ (git-ignored): one with the
// page as it opens, and one after choosing another Technical skills category and
// another Engineering practices topic. Paper must not depend on either choice, so
// the two should contain the same text. The page is rendered with print media,
// after fonts have loaded, with nothing animating.
//
// These files are QA output only. Never publish one as the owner's résumé: the
// downloadable PDF is the owner's own file, configured in content/data/profile.yaml.

import { mkdirSync } from "node:fs";
import path from "node:path";

import { chromium, type Browser, type Page } from "@playwright/test";

const DEFAULT_URL = "http://localhost:3100";
const OUTPUT_DIRECTORY = path.resolve("test-results", "resume-print");

function readUrlArgument(): string {
  const index = process.argv.indexOf("--url");
  return index === -1 ? DEFAULT_URL : (process.argv[index + 1] ?? DEFAULT_URL);
}

/** Chooses the last Technical skills category and the last practices topic, as a person would. */
async function changeSelections(page: Page) {
  const lastTab = page.locator("#skills [role=tab]").last();
  await lastTab.click();
  const lastTopic = page.locator("#practices [role=group] button").last();
  await lastTopic.click();
}

/**
 * One PDF from a fresh page, so no state (media, selection, scroll) carries over
 * from another capture. REVAMP_07's PDF showed the screen design because its
 * capture switched back to screen media before printing.
 */
async function printResume(browser: Browser, baseUrl: string, fileName: string, change: boolean) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${baseUrl}/resume`);
  await page.waitForLoadState("networkidle");
  if (change) await changeSelections(page);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => document.fonts.ready);
  const running = await page.evaluate(
    () => document.getAnimations().filter((animation) => animation.playState === "running").length,
  );
  if (running > 0) throw new Error(`${running} animation(s) still running in print`);
  const file = path.join(OUTPUT_DIRECTORY, fileName);
  await page.pdf({ path: file, format: "Letter", printBackground: true });
  console.log(`Wrote ${path.relative(process.cwd(), file)}`);
  await page.close();
}

async function main() {
  const baseUrl = readUrlArgument();
  mkdirSync(OUTPUT_DIRECTORY, { recursive: true });
  const browser = await chromium.launch();
  try {
    await printResume(browser, baseUrl, "resume-print-default.pdf", false);
    await printResume(browser, baseUrl, "resume-print-changed-selection.pdf", true);
  } finally {
    await browser.close();
  }
  console.log("QA output only: never publish these PDFs as the résumé download.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  console.error(
    `Is the export served at ${readUrlArgument()}? Run pnpm build, then pnpm serve:export.`,
  );
  process.exit(1);
});

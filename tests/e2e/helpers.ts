import type { Page } from "@playwright/test";

// Shared by the end-to-end specs. Only what several specs measure the same way
// lives here; anything specific to one page stays in its spec.

/** The WCAG 2.2 A and AA rule sets every axe scan checks. */
export const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/**
 * The application shell's geometry and scroll state: where the header, main and
 * footer sit, and whether main (the desktop scroll container) or the window scrolls.
 */
export function measureShell(page: Page) {
  return page.evaluate(() => {
    const main = document.querySelector("main");
    const header = document.querySelector("body > header");
    const footer = document.querySelector("body > footer");
    if (!main || !header || !footer) throw new Error("The application shell is incomplete");

    const edges = (element: Element) => {
      const box = element.getBoundingClientRect();
      return { top: Math.round(box.top), bottom: Math.round(box.bottom) };
    };
    return {
      header: edges(header),
      main: edges(main),
      footer: edges(footer),
      mainOverflowY: getComputedStyle(main).overflowY,
      mainScrollTop: main.scrollTop,
      mainCanScroll: main.scrollHeight > main.clientHeight,
      documentHeight: document.documentElement.scrollHeight,
      viewportHeight: window.innerHeight,
      windowScrollY: window.scrollY,
      iframeCount: document.querySelectorAll("iframe").length,
    };
  });
}

/**
 * Makes the current page long enough to scroll, however short its content is:
 * adds a tall block inside the page's own content, in the test browser only.
 * It never exists in the repository's content or the static export.
 *
 * The block is added only after React has hydrated, and to the route's first
 * server-rendered element (replaced on navigation) rather than inside a client
 * component: React removes a foreign node it finds while hydrating or
 * re-rendering, which made this fixture disappear intermittently
 * (BUILD_ORDER_09 QA report, section 15).
 */
export async function addLongContentFixture(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    const pageContent = document.querySelector("main > div > :first-child");
    const fixture = document.createElement("div");
    fixture.id = "long-content-fixture";
    fixture.style.height = "4000px";
    pageContent?.append(fixture);
  });
  await page.locator("#long-content-fixture").waitFor({ state: "attached" });
}

/**
 * The real (hashed) name of a CSS Modules class, such as "He57fa_codeBlock" for
 * "codeBlock", read from the page's stylesheets. Test-only elements use it, so
 * they are styled by the real stylesheet.
 */
export async function getModuleClass(page: Page, name: string): Promise<string> {
  const selectors = await page.evaluate(() =>
    [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules])
      // A class used only in media queries appears only inside them.
      .flatMap((rule) => (rule instanceof CSSMediaRule ? [...rule.cssRules] : [rule]))
      .map((rule) => (rule instanceof CSSStyleRule ? rule.selectorText : ""))
      .join("\n"),
  );
  const className = new RegExp(`\\.([\\w-]+_${name})(?![\\w-])`).exec(selectors)?.[1];
  if (!className) throw new Error(`The ${name} style was not found`);
  return className;
}

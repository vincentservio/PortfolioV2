import { expect, test } from "@playwright/test";

import { getNavigationCopy } from "@/lib/content/loadContent";

import { addLongContentFixture, measureShell, WEBKIT_TAB_SKIPS_LINKS } from "./helpers";

// The desktop application window (BUILD_ORDER_03.1): header, navigation and
// footer stay put and only <main> scrolls. Smaller, shorter or zoomed windows,
// mobile and print fall back to ordinary page scrolling. Each test sets its own
// viewport, so this file runs only in the desktop project.

const navigationCopy = getNavigationCopy();
const ROUTES = [
  ...navigationCopy.primaryNavigation.items.map((item) => item.href),
  navigationCopy.contactAction.href,
];
const DESKTOP_WINDOW = { width: 1440, height: 900 };

test("every route shares one shell that exactly fills the desktop window", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  const shells = [];

  for (const route of ROUTES) {
    await page.goto(route);
    const shell = await measureShell(page);

    expect(shell.documentHeight, route).toBe(shell.viewportHeight);
    expect(shell.footer.bottom, route).toBe(shell.viewportHeight);
    expect(shell.mainOverflowY, route).toBe("auto");
    expect(shell.iframeCount, route).toBe(0);
    shells.push({ header: shell.header, main: shell.main, footer: shell.footer });
  }

  for (const shell of shells) expect(shell).toEqual(shells[0]);
});

test("long content scrolls inside main while the header and footer stay put", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/projects");
  await addLongContentFixture(page);
  const before = await measureShell(page);
  expect(before.mainCanScroll).toBe(true);

  const mainBox = await page.getByRole("main").boundingBox();
  if (!mainBox) throw new Error("main is not rendered");
  await page.mouse.move(mainBox.x + mainBox.width / 2, mainBox.y + mainBox.height / 2);
  await page.mouse.wheel(0, 1500);

  await expect.poll(async () => (await measureShell(page)).mainScrollTop).toBeGreaterThan(0);
  const after = await measureShell(page);
  expect(after.header).toEqual(before.header);
  expect(after.footer).toEqual(before.footer);
  expect(after.windowScrollY).toBe(0);
  expect(after.documentHeight).toBe(after.viewportHeight);
});

test("after the skip link, the keyboard scrolls main", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", WEBKIT_TAB_SKIPS_LINKS);
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/projects");
  await addLongContentFixture(page);

  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("PageDown");

  await expect.poll(async () => (await measureShell(page)).mainScrollTop).toBeGreaterThan(0);
});

test("every focused element in main is scrolled into view", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", WEBKIT_TAB_SKIPS_LINKS);
  // Short enough that the overview overflows main, whatever its content.
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto("/");
  expect((await measureShell(page)).mainCanScroll).toBe(true);

  const focusableCount = await page.locator("main a, main button").count();
  for (let tabCount = 0; tabCount < focusableCount + 10; tabCount += 1) {
    await page.keyboard.press("Tab");
    const position = await page.evaluate(() => {
      const element = document.activeElement;
      const main = document.querySelector("main");
      if (!element || !main?.contains(element) || element === main) return null;
      const box = element.getBoundingClientRect();
      const mainBox = main.getBoundingClientRect();
      return { top: box.top, bottom: box.bottom, mainTop: mainBox.top, mainBottom: mainBox.bottom };
    });
    if (!position) continue;

    expect(position.top).toBeGreaterThanOrEqual(position.mainTop);
    expect(position.bottom).toBeLessThanOrEqual(position.mainBottom);
  }
});

test("navigation opens each page at its top, including back and forward", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/projects");
  await addLongContentFixture(page);
  await page.getByRole("main").evaluate((main) => (main.scrollTop = main.scrollHeight));
  const navigation = page.getByRole("navigation", {
    name: navigationCopy.primaryNavigation.label,
  });
  const overviewLabel =
    navigationCopy.primaryNavigation.items.find((item) => item.id === "overview")?.label ?? "";

  await navigation.getByRole("link", { name: overviewLabel }).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe("/");
  await expect.poll(async () => (await measureShell(page)).mainScrollTop).toBe(0);

  await page.goBack();
  await expect.poll(() => new URL(page.url()).pathname).toBe("/projects");
  await expect.poll(async () => (await measureShell(page)).mainScrollTop).toBe(0);

  await page.goForward();
  await expect.poll(() => new URL(page.url()).pathname).toBe("/");
  const shell = await measureShell(page);
  expect(shell.mainScrollTop).toBe(0);
  expect(shell.footer.bottom).toBe(shell.viewportHeight);
});

// 200% browser zoom on a 1440 × 900 window leaves a 720 × 450 CSS viewport.
for (const { name, width, height } of [
  { name: "a short desktop window", width: 1440, height: 560 },
  { name: "200% zoom", width: 720, height: 450 },
  { name: "a phone", width: 390, height: 844 },
]) {
  test(`${name} (${width}×${height}) falls back to ordinary page scrolling`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");

    const shell = await measureShell(page);
    expect(shell.mainOverflowY).toBe("visible");
    expect(shell.mainCanScroll).toBe(false);
    expect(shell.documentHeight).toBeGreaterThan(shell.viewportHeight);
  });
}

test("print never inherits the window's height or scrolling", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/");
  await page.emulateMedia({ media: "print" });

  const shell = await measureShell(page);
  expect(shell.mainOverflowY).toBe("visible");
  expect(shell.mainCanScroll).toBe(false);
});

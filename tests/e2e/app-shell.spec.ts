import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { getCommonCopy, getNavigationCopy } from "@/lib/content/loadContent";

import { WCAG_TAGS, WEBKIT_TAB_SKIPS_LINKS } from "./helpers";

// The shared application shell: header, navigation, skip link, footer.
// Runs in both the desktop and mobile projects.

const navigationCopy = getNavigationCopy();
const commonCopy = getCommonCopy();
const navigationItems = navigationCopy.primaryNavigation.items;
const ROUTES = [...navigationItems.map((item) => item.href), navigationCopy.contactAction.href];

function primaryNavigation(page: Page) {
  return page.getByRole("navigation", { name: navigationCopy.primaryNavigation.label });
}

for (const route of ROUTES) {
  test(`${route} has one h1, one main landmark and no detectable WCAG A/AA violations`, async ({
    page,
  }) => {
    await page.goto(route);

    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("main")).toHaveCount(1);
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("primary navigation reaches every destination and marks only it as current", async ({
  page,
}) => {
  await page.goto("/");
  const navigation = primaryNavigation(page);

  for (const item of navigationItems) {
    await navigation.getByRole("link", { name: item.label }).click();

    await expect.poll(() => new URL(page.url()).pathname).toBe(item.href);
    await expect(navigation.getByRole("link", { name: item.label })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1);
  }
});

test("the contact action opens the contact page", async ({ page }) => {
  await page.goto("/");

  await page
    .getByRole("banner")
    .getByRole("link", { name: navigationCopy.contactAction.label })
    .click();

  await expect.poll(() => new URL(page.url()).pathname).toBe(navigationCopy.contactAction.href);
});

test("the skip link is the first tab stop and moves focus to the main content", async ({
  page,
  browserName,
}) => {
  test.skip(browserName === "webkit", WEBKIT_TAB_SKIPS_LINKS);
  await page.goto("/");

  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: commonCopy.skipLinkLabel });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();

  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("keyboard users reach every navigation link with a visible focus indicator", async ({
  page,
  browserName,
}) => {
  test.skip(browserName === "webkit", WEBKIT_TAB_SKIPS_LINKS);
  await page.goto("/");
  const focusedLinks = new Map<string, string>();

  // Tab through the header: skip link, identity, five navigation links, contact.
  for (let tabCount = 0; tabCount < 10; tabCount += 1) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const element = document.activeElement;
      return element
        ? { text: element.textContent ?? "", outlineStyle: getComputedStyle(element).outlineStyle }
        : null;
    });
    if (focused) focusedLinks.set(focused.text, focused.outlineStyle);
  }

  for (const item of navigationItems) {
    expect(focusedLinks.get(item.label), item.label).toBe("solid");
  }
});

test("on small screens the tab bar stays fixed and never covers the page content", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const navigation = primaryNavigation(page);

  await expect(navigation).toHaveCSS("position", "fixed");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

  const navigationBox = await navigation.boundingBox();
  // The owner's name, or the last professional link when there are any.
  const lastFooterItemBox = await page
    .getByRole("contentinfo")
    .locator("p, li")
    .last()
    .boundingBox();
  expect(navigationBox).not.toBeNull();
  expect(lastFooterItemBox).not.toBeNull();
  if (navigationBox && lastFooterItemBox) {
    expect(lastFooterItemBox.y + lastFooterItemBox.height).toBeLessThanOrEqual(navigationBox.y);
  }
});

test("on desktop the navigation sits inside the header", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const navigation = primaryNavigation(page);
  await expect(navigation).toHaveCSS("position", "static");
  await expect(page.getByRole("banner").getByRole("navigation")).toHaveCount(1);
});

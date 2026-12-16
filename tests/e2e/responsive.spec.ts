import { expect, test, type Page } from "@playwright/test";

import {
  getArticles,
  getDemos,
  getNavigationCopy,
  getOverviewCopy,
  getProfile,
  getProjects,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getArticlePath, getDemoPath, getProjectPath } from "@/lib/content/schemas";

// Layout checks at representative widths. Each test sets its own viewport, so
// this file runs only in the desktop project. Chromium only: Firefox and WebKit are not tested.

// Every target width from docs/PRODUCT_REQUIREMENTS.md (Non-functional requirements).
const WIDTHS = [320, 375, 390, 640, 768, 1024, 1280, 1440, 1920];
const ROUTES = ["/", "/projects"];
// Every public page, checked at the BUILD_ORDER_08 review widths (which add the
// common 1366px and 1536px laptop widths).
const ALL_ROUTES = [
  "/",
  "/projects",
  getProjectPath(getProjects().featuredProject.slug),
  "/demos",
  getDemoPath(getDemos()[0]?.slug ?? ""),
  "/writing",
  getArticlePath(getArticles().featuredArticle.slug),
  "/resume",
  "/contact",
  "/this-page-does-not-exist",
];
const REVIEW_WIDTHS = [320, 375, 390, 640, 768, 1024, 1280, 1366, 1440, 1536, 1920];
const navigationCopy = getNavigationCopy();

async function hasHorizontalOverflow(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
}

for (const width of WIDTHS) {
  for (const route of ROUTES) {
    test(`${route} at ${width}px has no horizontal overflow and usable navigation`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);

      expect(await hasHorizontalOverflow(page)).toBe(false);
      const navigation = page.getByRole("navigation", {
        name: navigationCopy.primaryNavigation.label,
      });
      for (const item of navigationCopy.primaryNavigation.items) {
        await expect(navigation.getByRole("link", { name: item.label })).toBeInViewport();
      }
    });
  }
}

for (const width of REVIEW_WIDTHS) {
  test(`no page overflows horizontally at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ALL_ROUTES) {
      await page.goto(route);
      expect(await hasHorizontalOverflow(page), route).toBe(false);
    }
  });
}

test.describe("overview layout", () => {
  // The page shows placeholder markers as their short descriptions.
  const profile = formatContentForDisplay(getProfile());
  const copy = getOverviewCopy();
  const { featuredProject } = getProjects();

  async function getRegionBox(page: Page, name: string) {
    const box = await page
      .getByRole("main")
      .getByRole("region", { name, exact: true })
      .boundingBox();
    if (!box) throw new Error(`Overview region "${name}" is not rendered`);
    return box;
  }

  test("matches the V2 reference composition on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const profileBox = await getRegionBox(page, profile.headline);
    const metricsBox = await getRegionBox(page, copy.metrics.label);
    const techStackBox = await getRegionBox(page, copy.techStack.title);
    const experienceBox = await getRegionBox(page, copy.experience.title);
    const featuredBox = await getRegionBox(page, featuredProject.name);
    const philosophyBox = await getRegionBox(page, copy.philosophy.title);

    // Top: the open hero with the metrics beside it.
    expect(metricsBox.x).toBeGreaterThan(profileBox.x + profileBox.width);
    expect(metricsBox.y).toBeLessThan(profileBox.y + profileBox.height);

    // Below: core skills above experience in the sidebar, beside the wider
    // featured project; the philosophy card sits under the featured project.
    expect(techStackBox.y).toBeGreaterThan(profileBox.y + profileBox.height);
    expect(featuredBox.y).toBeCloseTo(techStackBox.y, 0);
    expect(experienceBox.y).toBeGreaterThan(techStackBox.y + techStackBox.height);
    expect(experienceBox.x).toBeCloseTo(techStackBox.x, 0);
    expect(featuredBox.x).toBeGreaterThan(techStackBox.x + techStackBox.width);
    expect(featuredBox.width).toBeGreaterThan(techStackBox.width * 1.5);
    expect(philosophyBox.y).toBeGreaterThan(featuredBox.y + featuredBox.height);
    // Both columns end on one line.
    expect(experienceBox.y + experienceBox.height).toBeCloseTo(
      philosophyBox.y + philosophyBox.height,
      0,
    );
  });

  for (const width of [390, 768]) {
    test(`keeps the reading order top to bottom at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");

      const profileBox = await getRegionBox(page, profile.headline);
      const metricsBox = await getRegionBox(page, copy.metrics.label);
      const experienceBox = await getRegionBox(page, copy.experience.title);
      const featuredBox = await getRegionBox(page, featuredProject.name);

      expect(metricsBox.y).toBeGreaterThanOrEqual(profileBox.y + profileBox.height);
      expect(experienceBox.y).toBeGreaterThan(metricsBox.y);
      expect(featuredBox.y).toBeGreaterThanOrEqual(experienceBox.y + experienceBox.height);
    });
  }
});

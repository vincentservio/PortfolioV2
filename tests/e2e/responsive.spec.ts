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

test.describe("overview bento grid", () => {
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

  test("matches the reference rows on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const profileBox = await getRegionBox(page, profile.headline);
    const metricsBox = await getRegionBox(page, copy.metrics.label);
    const techStackBox = await getRegionBox(page, copy.techStack.title);
    const experienceBox = await getRegionBox(page, copy.experience.title);
    const featuredBox = await getRegionBox(page, featuredProject.name);

    // Row 1: profile, metrics and tech stack side by side.
    expect(metricsBox.y).toBeCloseTo(profileBox.y, 0);
    expect(techStackBox.y).toBeCloseTo(profileBox.y, 0);
    expect(metricsBox.x).toBeGreaterThan(profileBox.x + profileBox.width);
    expect(techStackBox.x).toBeGreaterThan(metricsBox.x + metricsBox.width);

    // Row 2: experience beside the wider featured project.
    expect(experienceBox.y).toBeGreaterThan(profileBox.y + profileBox.height);
    expect(featuredBox.y).toBeCloseTo(experienceBox.y, 0);
    expect(featuredBox.width).toBeGreaterThan(experienceBox.width * 1.5);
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

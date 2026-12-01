import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import {
  getDemoForProject,
  getDemos,
  getDemosCopy,
  getNavigationCopy,
  getProjects,
  getProjectsCopy,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getDemoPath, getProjectPath } from "@/lib/content/schemas";

import { addLongContentFixture, WCAG_TAGS, measureShell } from "./helpers";

// The recorded demonstrations catalog (/demos) and the generated demonstration
// pages (/demos/<slug>), against the static export. Each test sets its own
// viewport, so this file runs only in the desktop project.

const copy = getDemosCopy();
const projectsCopy = getProjectsCopy();
const navigationCopy = getNavigationCopy();
const demos = formatContentForDisplay(getDemos());
const { projects, featuredProject } = getProjects();
const demosNavigationLabel =
  navigationCopy.primaryNavigation.items.find((item) => item.id === "demos")?.label ?? "";
const DESKTOP_WINDOW = { width: 1440, height: 900 };

// The page, its images and its media. Next.js link prefetches are left out: in
// a static export they can 404 on simple file servers, which is a hosting
// matter (BUILD_ORDER_10), not a broken media reference.
const CHECKED_RESOURCE_TYPES = new Set(["document", "image", "media"]);

/** Every page, image or media request that failed while the page loaded. */
function collectFailedRequests(page: Page) {
  const failures: string[] = [];
  page.on("response", (response) => {
    const isChecked = CHECKED_RESOURCE_TYPES.has(response.request().resourceType());
    if (isChecked && response.status() >= 400) {
      failures.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on("requestfailed", (request) => {
    if (CHECKED_RESOURCE_TYPES.has(request.resourceType()))
      failures.push(`failed ${request.url()}`);
  });
  return failures;
}

test("the catalog lists every demonstration, linked to its page, and passes axe", async ({
  page,
}) => {
  const failedRequests = collectFailedRequests(page);
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/demos");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(copy.catalog.title);
  for (const demo of demos) {
    await expect(
      page.getByRole("main").getByRole("link", { name: demo.title, exact: true }),
    ).toHaveAttribute("href", getDemoPath(demo.slug));
  }
  await expect(page.locator("video")).toHaveCount(0);
  expect(failedRequests).toEqual([]);

  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations).toEqual([]);
});

for (const demo of demos) {
  test(`${getDemoPath(demo.slug)} loads directly with Demos current and passes axe`, async ({
    page,
    request,
  }) => {
    const failedRequests = collectFailedRequests(page);
    await page.setViewportSize(DESKTOP_WINDOW);
    const response = await page.goto(getDemoPath(demo.slug));

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(demo.title);
    await expect(
      page
        .getByRole("navigation", { name: navigationCopy.primaryNavigation.label })
        .getByRole("link", { name: demosNavigationLabel }),
    ).toHaveAttribute("aria-current", "page");
    await expect(page.getByText(copy.availabilityLabels[demo.availability])).toBeVisible();

    // A planned recording shows the honest placeholder and nothing that looks playable.
    if (demo.availability === "planned") {
      await expect(page.getByText(copy.media.unavailable)).toBeVisible();
      await expect(page.locator("main video, main audio")).toHaveCount(0);
      await expect(page.getByRole("main").getByRole("button")).toHaveCount(0);
    } else {
      await expect(page.getByText(copy.media.unavailable)).toHaveCount(0);
    }

    // An available video has native controls, never autoplays, and its files are served.
    const videos = page.locator("main video");
    await expect(videos).toHaveCount(demo.media?.type === "video" ? 1 : 0);
    if (demo.media?.type === "video") {
      await expect(videos).toHaveJSProperty("controls", true);
      await expect(videos).toHaveJSProperty("autoplay", false);
      await expect(videos.locator("track")).toHaveCount(demo.media.captions ? 1 : 0);
      const captions = demo.media.captions ? [demo.media.captions.src] : [];
      for (const file of [...demo.media.sources, ...captions]) {
        expect((await request.get(file)).status(), file).toBe(200);
      }
    }

    const project = projects.find((candidate) => candidate.slug === demo.project);
    await expect(page.getByRole("link", { name: projectsCopy.caseStudyLabel })).toHaveAttribute(
      "href",
      getProjectPath(project?.slug ?? ""),
    );
    expect(failedRequests).toEqual([]);

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("an unknown demonstration slug is a 404", async ({ page }) => {
  const response = await page.goto("/demos/does-not-exist");

  expect(response?.status()).toBe(404);
});

test("the overview and every case study link to the project's demonstration, if it has one", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  const pages = [
    { route: "/", project: featuredProject },
    ...projects.map((project) => ({ route: getProjectPath(project.slug), project })),
  ];

  for (const { route, project } of pages) {
    const demo = getDemoForProject(project.slug);
    await page.goto(route);
    const main = page.getByRole("main");
    // The label matches the recording's availability; without one there is no link.
    for (const availability of ["available", "planned"] as const) {
      await expect(
        main.getByRole("link", { name: projectsCopy.demoActionLabels[availability], exact: true }),
        `${route}: ${availability}`,
      ).toHaveCount(demo?.availability === availability ? 1 : 0);
    }
    if (demo) {
      await main
        .getByRole("link", {
          name: projectsCopy.demoActionLabels[demo.availability],
          exact: true,
        })
        .click();
      await expect.poll(() => new URL(page.url()).pathname).toBe(getDemoPath(demo.slug));
    }
  }
});

test("on desktop a demonstration scrolls inside main with the header and footer fixed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto(getDemoPath(demos[0]?.slug ?? ""));
  await addLongContentFixture(page);
  const before = await measureShell(page);
  expect(before.mainCanScroll).toBe(true);

  await page.getByRole("main").evaluate((main) => main.scrollTo(0, main.scrollHeight));

  const after = await measureShell(page);
  expect(after.mainScrollTop).toBeGreaterThan(0);
  expect(after.windowScrollY).toBe(0);
  expect(after.header.top).toBe(before.header.top);
  expect(after.footer.bottom).toBe(before.footer.bottom);
});

test("on a phone demonstrations scroll with the page and stay reachable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const route of ["/demos", getDemoPath(demos[0]?.slug ?? "")]) {
    await page.goto(route);
    await addLongContentFixture(page);
    const scrollsWithPage = await page.evaluate(
      () =>
        getComputedStyle(document.querySelector("main") ?? document.body).overflowY === "visible" &&
        document.documentElement.scrollHeight > window.innerHeight,
    );
    expect(scrollsWithPage, route).toBe(true);
    const lastCard = page.getByRole("main").getByRole("article").last();
    if ((await lastCard.count()) > 0) {
      await lastCard.scrollIntoViewIfNeeded();
      await expect(lastCard).toBeInViewport();
    }
  }
});

for (const width of [320, 390, 768, 1024, 1366, 1440, 1920]) {
  test(`demonstration pages have no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const route of ["/demos", getDemoPath(demos[0]?.slug ?? "")]) {
      await page.goto(route);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow, route).toBe(false);
    }
  });
}

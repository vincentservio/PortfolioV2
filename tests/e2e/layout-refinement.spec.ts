import { readFileSync } from "node:fs";
import path from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import {
  getArticles,
  getCommonCopy,
  getContactCopy,
  getDemos,
  getDemosCopy,
  getErrorsCopy,
  getNavigationCopy,
  getProjects,
} from "@/lib/content/loadContent";
import { getArticlePath, getDemoPath, getProjectPath } from "@/lib/content/schemas";

import { getModuleClass, WCAG_TAGS } from "./helpers";

// BUILD_ORDER_08 layout refinements, against the static export: the not-found
// page, adaptive catalog grids, the long-form and demonstration workspaces, the
// résumé dates, the contact columns, the detail header spacing, the mobile tab
// labels and the mobile footer. Each test sets its own viewport, so this file
// runs only in the desktop project.

const notFound = getErrorsCopy().notFound;
const navigationCopy = getNavigationCopy();
const { longForm } = getCommonCopy();
const { featuredProject, additionalProjects } = getProjects();
const featuredArticlePath = getArticlePath(getArticles().featuredArticle.slug);
const demos = getDemos();
const demosCopy = getDemosCopy();
const contactCopy = getContactCopy();

const UNKNOWN_ROUTES = [
  "/this-page-does-not-exist",
  getProjectPath("does-not-exist"),
  getDemoPath("does-not-exist"),
  getArticlePath("does-not-exist"),
];

test.describe("not-found page", () => {
  for (const route of UNKNOWN_ROUTES) {
    test(`${route} answers 404 with the custom page inside the application shell`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      const response = await page.goto(route);

      expect(response?.status()).toBe(404);
      await expect(page).toHaveTitle(new RegExp(notFound.title));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(notFound.title);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const main = page.getByRole("main");
      await expect(main.getByRole("link", { name: notFound.overviewAction.label })).toHaveAttribute(
        "href",
        notFound.overviewAction.href,
      );
      await expect(main.getByRole("link", { name: notFound.projectsAction.label })).toHaveAttribute(
        "href",
        notFound.projectsAction.href,
      );
      // The shell is the same as on every other page.
      await expect(
        page.getByRole("navigation", { name: navigationCopy.primaryNavigation.label }),
      ).toBeVisible();
      await expect(page.locator("body > footer")).toBeAttached();
    });
  }

  test("has no detectable WCAG A/AA violations and its actions navigate", async ({ page }) => {
    await page.goto(UNKNOWN_ROUTES[0] ?? "/");
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);

    await page.getByRole("main").getByRole("link", { name: notFound.projectsAction.label }).click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(notFound.projectsAction.href);
  });

  test("is exported as out/404.html with its copy and noindex", () => {
    const html = readFileSync(path.join(process.cwd(), "out", "404.html"), "utf8");

    expect(html).toContain(notFound.title);
    expect(html).toContain(notFound.overviewAction.label);
    expect(html).toContain(notFound.projectsAction.label);
    expect(html).toContain('<meta name="robots" content="noindex"/>');
  });
});

/** One column of cards on a phone, two on a tablet, three on a wide desktop from three cards up. */
function getExpectedColumns(cards: number, width: number) {
  if (width < 768) return 1;
  return width >= 1280 && cards >= 3 ? 3 : 2;
}

/** The number of cards and columns of the card list in main. */
function getCardGrid(page: Page) {
  return page.evaluate(() => {
    const list = [...document.querySelectorAll("main ul")].find(
      (candidate) =>
        candidate.children.length > 0 &&
        [...candidate.children].every((item) => item.querySelector(":scope > article")),
    );
    if (!list) throw new Error("No card list on this page");
    return {
      cards: list.children.length,
      columns: getComputedStyle(list).gridTemplateColumns.split(" ").length,
    };
  });
}

test.describe("adaptive catalog grids", () => {
  // /projects has no card list when the featured project is the only one.
  const catalogs = [
    { route: "/projects", expectedCards: additionalProjects.length },
    { route: "/demos", expectedCards: demos.length },
  ];
  for (const { route, expectedCards } of catalogs) {
    test(`${route} uses the right number of columns for its cards`, async ({ page }) => {
      for (const width of [390, 768, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route);
        if (expectedCards === 0) {
          await expect(page.locator("main li > article")).toHaveCount(0);
          continue;
        }
        const { cards, columns } = await getCardGrid(page);
        expect(cards).toBe(expectedCards);
        expect(columns, `${route} at ${width}px`).toBe(getExpectedColumns(cards, width));
      }
    });
  }

  // Controlled: the real grid with one to four copies of a real card, in the test
  // browser only, so every count is checked however many records content/ has.
  for (const count of [1, 2, 3, 4]) {
    test(`${count} cards never leave an unused column`, async ({ page }) => {
      await page.goto("/demos");
      await page.waitForLoadState("networkidle");
      // Edit the list only after React has hydrated it (React keeps a "__reactFiber"
      // key on each hydrated node); otherwise a late hydration under load can put
      // the original cards back (seen once in WebKit, REVAMP_05; QA-13 had the same cause).
      await page.waitForFunction(() => {
        const card = document.querySelector("main li:has(> article)");
        return card !== null && Object.keys(card).some((key) => key.startsWith("__reactFiber"));
      });
      await page.evaluate((cardCount) => {
        const card = document.querySelector("main li:has(> article)");
        const list = card?.parentElement;
        if (!card || !list) throw new Error("No card list on this page");
        list.replaceChildren(...Array.from({ length: cardCount }, () => card.cloneNode(true)));
      }, count);

      for (const width of [390, 768, 1280, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const { cards, columns } = await getCardGrid(page);
        expect(cards).toBe(count);
        // A single card keeps the width of one column instead of stretching.
        expect(columns, `at ${width}px`).toBe(getExpectedColumns(count, width));
      }
    });
  }

  test("a project card's arrow stays on the title row", async ({ page }) => {
    test.skip(additionalProjects.length === 0, "The only project is the featured one");
    for (const width of [390, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/projects");
      const rows = await page.evaluate(() =>
        [...document.querySelectorAll("main li > article")].map((card) => {
          const heading = card.querySelector("h3");
          const header = heading?.parentElement?.parentElement;
          const arrow = header?.lastElementChild;
          const summary = header?.nextElementSibling;
          if (!heading || !arrow || !summary) throw new Error("Unexpected project card markup");
          return {
            arrowTop: arrow.getBoundingClientRect().top,
            arrowBottom: arrow.getBoundingClientRect().bottom,
            headerTop: header.getBoundingClientRect().top,
            summaryTop: summary.getBoundingClientRect().top,
          };
        }),
      );
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect(row.arrowTop - row.headerTop, `arrow at ${width}px`).toBeLessThanOrEqual(8);
        expect(row.arrowBottom).toBeLessThanOrEqual(row.summaryTop);
      }
    }
  });
});

test.describe("long-form workspace", () => {
  for (const route of [getProjectPath(featuredProject.slug), featuredArticlePath]) {
    // REVAMP_03 (V2): the facts moved into a details card at the top of the rail, above
    // the table of contents, as on the references. Superseded V1 check: the contents
    // started level with the facts. Kept: the facts come first in the same column as the
    // contents, that rail sits beside the reading column, and the contents are visible in
    // the first window.
    test(`${route}: the rail starts beside the reading column with the contents in view`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      // Read from the layout itself: the rail is the table of contents' aside, and
      // the reading column is the layout's last child.
      const layout = await page
        .getByRole("navigation", { name: longForm.tableOfContentsLabel })
        .evaluate((contents) => {
          const rail = contents.closest("aside");
          const facts = rail?.querySelector("dl")?.closest("section");
          const reading = rail?.parentElement?.lastElementChild;
          if (!rail || !facts || !reading) return null;
          const box = (element: Element) => {
            const { x, y, width } = element.getBoundingClientRect();
            return { x, y, width };
          };
          return { contents: box(contents), facts: box(facts), reading: box(reading) };
        });
      if (!layout) throw new Error("The workspace is not rendered");
      const { contents, facts, reading } = layout;

      // Facts and contents share the rail column, facts first.
      expect(Math.abs(contents.x - facts.x)).toBeLessThanOrEqual(1);
      expect(facts.y).toBeLessThan(contents.y);
      // The rail is beside the reading column, not below it.
      expect(facts.x).toBeGreaterThanOrEqual(reading.x + reading.width);
      expect(contents.y).toBeLessThan(900);
    });

    test(`${route}: on a phone the facts come before the table of contents`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);
      const contents = await page
        .getByRole("navigation", { name: longForm.tableOfContentsLabel })
        .boundingBox();
      const facts = await page.getByRole("main").locator("dl").first().boundingBox();
      if (!contents || !facts) throw new Error("The workspace is not rendered");

      expect(facts.y).toBeLessThan(contents.y);
    });
  }
});

test.describe("demonstration workspace", () => {
  // Both page structures are always tested with synthetic content in contentScenarios.test.tsx.
  const withWalkthrough = demos.find((demo) => demo.walkthrough);
  const withoutWalkthrough = demos.find((demo) => !demo.walkthrough);

  async function measure(page: Page) {
    // The media area, whether it holds a recording or the placeholder.
    const mediaClass = await getModuleClass(page, "media");
    const media = await page.locator(`main .${mediaClass}`).boundingBox();
    const details = await page.getByRole("main").locator("dl").first().boundingBox();
    if (!media || !details) throw new Error("The demonstration is not rendered");
    return { media, details };
  }

  test("with a walkthrough, the media and details share the window from 1280px", async ({
    page,
  }) => {
    test.skip(!withWalkthrough, "No demonstration has a walkthrough");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(getDemoPath(withWalkthrough?.slug ?? ""));
    const { media, details } = await measure(page);

    expect(details.x).toBeGreaterThan(media.x + media.width);
    const share = media.width / (details.x + details.width - media.x);
    expect(share).toBeGreaterThan(0.6);
    expect(share).toBeLessThan(0.72);
    await expect(
      page.getByRole("heading", { name: demosCopy.detail.walkthroughTitle, exact: true }),
    ).toBeInViewport();
  });

  test("on a phone, with a walkthrough, the media comes first and everything stacks", async ({
    page,
  }) => {
    test.skip(!withWalkthrough, "No demonstration has a walkthrough");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(getDemoPath(withWalkthrough?.slug ?? ""));
    const { media, details } = await measure(page);

    expect(details.y).toBeGreaterThan(media.y + media.height);
  });

  test("without a walkthrough, the page stays a single column", async ({ page }) => {
    test.skip(!withoutWalkthrough, "Every demonstration has a walkthrough");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(getDemoPath(withoutWalkthrough?.slug ?? ""));
    const { media, details } = await measure(page);

    expect(media.y).toBeGreaterThan(details.y + details.height);
  });
});

test("detail pages keep the first block close to the header", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of [
    getProjectPath(featuredProject.slug),
    getDemoPath(demos[0]?.slug ?? ""),
    featuredArticlePath,
    "/resume",
  ]) {
    await page.goto(route);
    const gap = await page.evaluate(() => {
      const header = document.querySelector("main header");
      const description = header?.lastElementChild;
      const next = header?.nextElementSibling;
      if (!description || !next) throw new Error("Unexpected page header markup");
      return next.getBoundingClientRect().top - description.getBoundingClientRect().bottom;
    });
    expect(gap, route).toBeLessThanOrEqual(48);
  }
});

test("résumé dates sit next to their role titles", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/resume");
  const gaps = await page.evaluate(() =>
    [...document.querySelectorAll("main ol > li h3")].map((role) => {
      const period = role.nextElementSibling;
      if (!period) throw new Error("A position has no period");
      return period.getBoundingClientRect().left - role.getBoundingClientRect().right;
    }),
  );
  expect(gaps.length).toBeGreaterThan(0);
  for (const gap of gaps) expect(gap).toBeLessThanOrEqual(24);
});

test("contact details and availability share the window evenly", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/contact");
  const main = page.getByRole("main");
  const methods = await main.getByRole("region", { name: contactCopy.methodsTitle }).boundingBox();
  const availability = await main
    .getByRole("region", { name: contactCopy.availabilityTitle })
    .boundingBox();
  // The header's content box (its Container), whose edges main's content shares.
  const headerContent = await page.locator("body > header > div").boundingBox();
  if (!methods || !availability || !headerContent) {
    throw new Error("The contact page is not rendered");
  }

  expect(Math.abs(methods.width - availability.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(methods.height - availability.height)).toBeLessThanOrEqual(1);
  // The right card ends where the header content ends, not short of it.
  expect(availability.x + availability.width).toBeCloseTo(headerContent.x + headerContent.width, 0);
});

test.describe("mobile tab bar", () => {
  for (const width of [320, 375, 390, 768]) {
    test(`every tab label fits on one line at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/projects");
      const navigation = page.getByRole("navigation", {
        name: navigationCopy.primaryNavigation.label,
      });
      const tabs = await navigation.evaluate((element) =>
        [...element.querySelectorAll("a")].map((link) => {
          const label = link.querySelector("span");
          const box = link.getBoundingClientRect();
          return {
            text: link.textContent,
            lines: label ? label.getClientRects().length : 0,
            width: box.width,
            height: box.height,
            iconTop: link.querySelector("svg")?.getBoundingClientRect().top ?? 0,
          };
        }),
      );

      expect(tabs).toHaveLength(navigationCopy.primaryNavigation.items.length);
      for (const tab of tabs) {
        expect(tab.lines, tab.text ?? "").toBe(1);
        expect(tab.width).toBeGreaterThanOrEqual(44);
        expect(tab.height).toBeGreaterThanOrEqual(44);
        expect(tab.iconTop).toBe(tabs[0]?.iconTop);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        ),
      ).toBe(false);
    });
  }
});

test("the mobile footer stays compact", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/contact");
  const footer = await page.locator("body > footer").boundingBox();
  if (!footer) throw new Error("The footer is not rendered");

  expect(footer.height).toBeLessThanOrEqual(200);
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import {
  getCaseStudy,
  getCommonCopy,
  getNavigationCopy,
  getOverviewProjects,
  getProjects,
  getProjectsCopy,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getProjectPath } from "@/lib/content/schemas";

import { addLongContentFixture, WCAG_TAGS, measureShell } from "./helpers";

// The case studies catalog (/projects) and the generated case study pages
// (/projects/<slug>), against the static export. Each test sets its own
// viewport, so this file runs only in the desktop project.

const copy = getProjectsCopy();
const navigationCopy = getNavigationCopy();
const { projects, featuredProject, additionalProjects, categories } =
  formatContentForDisplay(getProjects());
const supportingProjects = formatContentForDisplay(getOverviewProjects());
const projectsNavigationLabel =
  navigationCopy.primaryNavigation.items.find((item) => item.id === "projects")?.label ?? "";
const featuredPath = getProjectPath(featuredProject.slug);
const DESKTOP_WINDOW = { width: 1440, height: 900 };

function primaryNavigation(page: Page) {
  return page.getByRole("navigation", { name: navigationCopy.primaryNavigation.label });
}

test("the catalog shows the featured project and links every project to its case study", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/projects");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(copy.catalog.title);
  await expect(
    page.getByRole("heading", { level: 2, name: featuredProject.name, exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: copy.caseStudyLabel }).first()).toHaveAttribute(
    "href",
    featuredPath,
  );
  for (const project of additionalProjects) {
    await expect(
      page.getByRole("main").getByRole("link", { name: project.name, exact: true }),
    ).toHaveAttribute("href", getProjectPath(project.slug));
  }
});

test("category filters show only matching projects, including the featured one", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/projects");
  const filters = page.getByRole("group", { name: copy.catalog.filterLabel });

  for (const category of categories) {
    const button = filters.getByRole("button", { name: category.label, exact: true });
    if ((await button.count()) === 0) continue; // only categories in use are offered
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");

    for (const project of projects) {
      const heading = page
        .getByRole("main")
        .getByRole("heading", { name: project.name, exact: true });
      const isInCategory = project.categories.includes(category.id);
      await expect(heading, `${project.name} under ${category.label}`).toHaveCount(
        isInCategory ? 1 : 0,
      );
    }
  }

  await filters.getByRole("button", { name: copy.catalog.allCategoriesLabel }).click();
  for (const project of projects) {
    await expect(
      page.getByRole("main").getByRole("heading", { name: project.name, exact: true }),
    ).toHaveCount(1);
  }
});

for (const project of projects) {
  test(`${getProjectPath(project.slug)} loads directly, keeps Case Studies current and passes axe`, async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_WINDOW);
    const response = await page.goto(getProjectPath(project.slug));

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.name);
    await expect(page.getByRole("main").getByText(project.summary).first()).toBeVisible();
    await expect(
      primaryNavigation(page).getByRole("link", {
        name: projectsNavigationLabel,
      }),
    ).toHaveAttribute("aria-current", "page");
    await expect(page.getByText(copy.statusLabels[project.status]).first()).toBeVisible();

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("the catalog passes axe", async ({ page }) => {
  await page.goto("/projects");
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations).toEqual([]);
});

test("homepage project links open the matching case study", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);

  await page.goto("/");
  await page.getByRole("link", { name: copy.caseStudyLabel }).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(featuredPath);

  for (const project of supportingProjects) {
    await page.goto("/");
    await page.getByRole("main").getByRole("link", { name: project.name, exact: true }).click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(getProjectPath(project.slug));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.name);
  }
});

test("an unknown project slug is a 404", async ({ page }) => {
  const response = await page.goto("/projects/does-not-exist");

  expect(response?.status()).toBe(404);
});

test("table of contents links scroll main while the header and footer stay put", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto(featuredPath);
  await addLongContentFixture(page);
  const before = await measureShell(page);
  const lastHeading = getCaseStudy(featuredProject.slug).headings.at(-1);
  if (!lastHeading) throw new Error("The featured case study has no sections");

  await page
    .getByRole("navigation", { name: getCommonCopy().longForm.tableOfContentsLabel })
    .getByRole("link", { name: lastHeading.text, exact: true })
    .click();

  await expect(
    page.getByRole("heading", { level: 2, name: lastHeading.text, exact: true }),
  ).toBeInViewport();
  const after = await measureShell(page);
  expect(after.mainOverflowY).toBe("auto");
  expect(after.mainScrollTop).toBeGreaterThan(0);
  expect(after.windowScrollY).toBe(0);
  expect(after.header.top).toBe(before.header.top);
  expect(after.footer.bottom).toBe(before.footer.bottom);
  expect(after.documentHeight).toBe(after.viewportHeight);
});

test("a direct link to a section opens the case study at that section", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  const lastHeading = getCaseStudy(featuredProject.slug).headings.at(-1);
  if (!lastHeading) throw new Error("The featured case study has no sections");

  await page.goto(`${featuredPath}#${lastHeading.id}`);

  await expect(
    page.getByRole("heading", { level: 2, name: lastHeading.text, exact: true }),
  ).toBeInViewport();
});

test("on a phone the case study scrolls with the page and its sections are reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(featuredPath);
  await addLongContentFixture(page);

  const shell = await measureShell(page);
  expect(shell.mainOverflowY).toBe("visible");
  expect(shell.documentHeight).toBeGreaterThan(shell.viewportHeight);

  const lastHeading = getCaseStudy(featuredProject.slug).headings.at(-1);
  if (!lastHeading) throw new Error("The featured case study has no sections");
  await page
    .getByRole("navigation", { name: getCommonCopy().longForm.tableOfContentsLabel })
    .getByRole("link", { name: lastHeading.text, exact: true })
    .click();
  await expect(
    page.getByRole("heading", { level: 2, name: lastHeading.text, exact: true }),
  ).toBeInViewport();
});

for (const width of [320, 390, 768, 1024, 1366, 1440, 1920]) {
  test(`case study pages have no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const route of ["/projects", featuredPath]) {
      await page.goto(route);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow, route).toBe(false);
    }
  });
}

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import {
  getArticleBody,
  getArticles,
  getCommonCopy,
  getNavigationCopy,
  getWritingCopy,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getArticlePath } from "@/lib/content/schemas";

import { addLongContentFixture, getModuleClass, WCAG_TAGS, measureShell } from "./helpers";

// The writing catalog (/writing) and the generated article pages
// (/writing/<slug>), against the static export. Each test sets its own
// viewport, so this file runs only in the desktop project.

const copy = getWritingCopy();
const { longForm } = getCommonCopy();
const navigationCopy = getNavigationCopy();
const { articles, featuredArticle } = formatContentForDisplay(getArticles());
const featuredPath = getArticlePath(featuredArticle.slug);
const writingNavigationLabel =
  navigationCopy.primaryNavigation.items.find((item) => item.id === "writing")?.label ?? "";
const DESKTOP_WINDOW = { width: 1440, height: 900 };

test("the catalog lists every article, labels drafts and passes axe", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/writing");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(copy.catalog.title);
  await expect(
    page.getByRole("heading", { level: 2, name: featuredArticle.title, exact: true }),
  ).toBeVisible();
  for (const article of articles) {
    await expect(
      page.getByRole("main").getByRole("link", { name: article.title, exact: true }),
    ).toHaveAttribute("href", getArticlePath(article.slug));
  }
  const draftCount = articles.filter((article) => article.status === "draft").length;
  await expect(
    page.getByRole("main").getByText(copy.statusLabels.draft, { exact: true }),
  ).toHaveCount(draftCount);

  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations).toEqual([]);
});

for (const article of articles) {
  test(`${getArticlePath(article.slug)} loads directly with Writing current and passes axe`, async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_WINDOW);
    const response = await page.goto(getArticlePath(article.slug));

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(article.title);
    await expect(
      page
        .getByRole("navigation", { name: navigationCopy.primaryNavigation.label })
        .getByRole("link", { name: writingNavigationLabel }),
    ).toHaveAttribute("aria-current", "page");
    // Only a draft carries the notice; a published article shows its dates instead.
    await expect(page.getByText(copy.article.draftNotice)).toHaveCount(
      article.status === "draft" ? 1 : 0,
    );
    await expect(page.getByRole("main").locator("dl").first().locator("time")).toHaveCount(
      [article.publishedOn, article.updatedOn].filter(Boolean).length,
    );

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("an unknown article slug is a 404", async ({ page }) => {
  const response = await page.goto("/writing/does-not-exist");

  expect(response?.status()).toBe(404);
});

test("catalog and related-article links open the right article", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/writing");
  await page
    .getByRole("main")
    .getByRole("link", { name: featuredArticle.title, exact: true })
    .click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(featuredPath);

  const relatedSlug = featuredArticle.relatedArticles?.[0];
  const related = articles.find((article) => article.slug === relatedSlug);
  if (related) {
    await page
      .getByRole("region", { name: copy.article.relatedArticlesTitle, exact: true })
      .getByRole("link", { name: related.title, exact: true })
      .click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(getArticlePath(related.slug));
  }
});

test("table of contents links scroll main while the header and footer stay put", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto(featuredPath);
  await addLongContentFixture(page);
  const before = await measureShell(page);
  const lastHeading = getArticleBody(featuredArticle.slug).headings.at(-1);
  if (!lastHeading) throw new Error("The featured article has no sections");

  await page
    .getByRole("navigation", { name: longForm.tableOfContentsLabel })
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

// Whether or not the article contains code, a long code block is added in the
// test browser only, inside the real article column, styled by the real stylesheet.
for (const width of [390, 1440]) {
  test(`a long code line scrolls inside its block, not the page, at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(featuredPath);
    const codeBlockClass = await getModuleClass(page, "codeBlock");
    await page
      .getByRole("main")
      .locator("h2")
      .first()
      .evaluate(
        (heading, { className, label }) => {
          const fixture = heading.ownerDocument.createElement("pre");
          fixture.id = "code-block-fixture";
          fixture.className = className;
          fixture.setAttribute("role", "region");
          fixture.setAttribute("aria-label", label);
          fixture.tabIndex = 0;
          fixture.textContent = `let line = "${"x".repeat(400)}";`;
          heading.after(fixture);
        },
        { className: codeBlockClass, label: longForm.codeBlockLabel },
      );

    const hasPageOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasPageOverflow).toBe(false);

    // Keyboard users can reach the block and scroll it sideways.
    const codeBlock = page.locator("#code-block-fixture");
    await codeBlock.focus();
    await expect(codeBlock).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => codeBlock.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  });
}

test("on a phone an article scrolls with the page and its sections are reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(featuredPath);
  await addLongContentFixture(page);

  const shell = await measureShell(page);
  expect(shell.mainOverflowY).toBe("visible");
  expect(shell.documentHeight).toBeGreaterThan(shell.viewportHeight);

  const lastHeading = getArticleBody(featuredArticle.slug).headings.at(-1);
  if (!lastHeading) throw new Error("The featured article has no sections");
  await page
    .getByRole("navigation", { name: longForm.tableOfContentsLabel })
    .getByRole("link", { name: lastHeading.text, exact: true })
    .click();
  await expect(
    page.getByRole("heading", { level: 2, name: lastHeading.text, exact: true }),
  ).toBeInViewport();
});

for (const width of [320, 390, 768, 1024, 1366, 1440, 1920]) {
  test(`writing pages have no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const route of ["/writing", featuredPath]) {
      await page.goto(route);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow, route).toBe(false);
    }
  });
}

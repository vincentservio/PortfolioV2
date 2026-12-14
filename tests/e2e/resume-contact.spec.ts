import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import {
  getContactCopy,
  getExperience,
  getNavigationCopy,
  getResumeCopy,
  getResumeFile,
  getSkillGroups,
  getSocialLinks,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";

import { addLongContentFixture, WCAG_TAGS, measureShell } from "./helpers";

// The résumé (/resume) and contact (/contact) pages, against the static export.
// Each test sets its own viewport, so this file runs only in the desktop project.

const resumeCopy = getResumeCopy();
const contactCopy = getContactCopy();
const navigationCopy = getNavigationCopy();
const experience = formatContentForDisplay(getExperience());
const skillGroups = formatContentForDisplay(getSkillGroups());
const resumeFile = getResumeFile();
const contactMethods = getSocialLinks();
const resumeNavigationLabel =
  navigationCopy.primaryNavigation.items.find((item) => item.id === "resume")?.label ?? "";
const DESKTOP_WINDOW = { width: 1440, height: 900 };

test("the résumé shows every position and skill group, with Résumé current", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  const response = await page.goto("/resume");

  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(
    page
      .getByRole("navigation", { name: navigationCopy.primaryNavigation.label })
      .getByRole("link", { name: resumeNavigationLabel }),
  ).toHaveAttribute("aria-current", "page");
  const main = page.getByRole("main");
  await expect(
    main
      .getByRole("region", { name: resumeCopy.experienceTitle, exact: true })
      .getByRole("heading", { level: 3 }),
  ).toHaveCount(experience.positions.length);
  for (const group of skillGroups) {
    await expect(
      main
        .getByRole("region", { name: resumeCopy.skillsTitle, exact: true })
        .getByRole("heading", { level: 3, name: group.label, exact: true }),
    ).toBeVisible();
  }
});

// Both states are always tested with synthetic content in contentScenarios.test.tsx.
test("the résumé offers a download only for a configured PDF that is served", async ({
  page,
  request,
}) => {
  await page.goto("/resume");
  const downloadLinks = page.locator("a[download]");

  if (resumeFile) {
    await expect(downloadLinks).toHaveCount(1);
    await expect(downloadLinks).toHaveAttribute("href", resumeFile);
    await expect(page.getByText(resumeCopy.download.unavailable)).toHaveCount(0);
    const response = await request.get(resumeFile);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/pdf");
  } else {
    await expect(page.getByText(resumeCopy.download.unavailable)).toBeVisible();
    await expect(downloadLinks).toHaveCount(0);
  }
});

test("the contact page lists every contact method", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  const response = await page.goto("/contact");

  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(contactCopy.title);
  const methods = page.getByRole("region", { name: contactCopy.methodsTitle });
  await expect(methods.getByRole("listitem")).toHaveCount(contactMethods.length);
  // A method without a real destination is never a link.
  await expect(methods.getByRole("link")).toHaveCount(
    contactMethods.filter((method) => method.href).length,
  );
  for (const link of await methods.getByRole("link").all()) {
    expect(await link.getAttribute("href")).toMatch(/^(https:\/\/|mailto:)/);
  }
});

// axe runs in its own page: in Playwright's Firefox, axe and a named-region
// lookup (getByRole("region", { name })) in the same page crash the page, in
// either order (a test-tool interaction, not a site defect; REVAMP_05 report).
for (const route of ["/resume", "/contact"]) {
  test(`${route} passes axe`, async ({ page }) => {
    await page.setViewportSize(DESKTOP_WINDOW);
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("résumé and contact link to each other, and the header reaches contact", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);

  await page.goto("/resume");
  await page.getByRole("main").getByRole("link", { name: resumeCopy.contactAction.label }).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(resumeCopy.contactAction.href);

  await page.getByRole("link", { name: contactCopy.resumeAction.label }).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(contactCopy.resumeAction.href);

  await page
    .getByRole("banner")
    .getByRole("link", { name: navigationCopy.contactAction.label })
    .click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(navigationCopy.contactAction.href);
});

test("on a short desktop window the résumé scrolls inside main with the shell fixed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto("/resume");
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

test("on a phone both pages scroll with the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const route of ["/resume", "/contact"]) {
    await page.goto(route);
    await addLongContentFixture(page);
    const shell = await measureShell(page);
    expect(shell.mainOverflowY, route).toBe("visible");
    expect(shell.documentHeight, route).toBeGreaterThan(shell.viewportHeight);
  }
});

test("printing the résumé drops the shell and window limits and keeps every position", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/resume");
  await page.emulateMedia({ media: "print" });

  const printed = await page.evaluate(() => {
    const main = document.querySelector("main");
    const header = document.querySelector("body > header");
    const footer = document.querySelector("body > footer");
    const heading = document.querySelector("h1");
    if (!main || !header || !footer || !heading) throw new Error("The page is incomplete");
    return {
      headerDisplay: getComputedStyle(header).display,
      footerDisplay: getComputedStyle(footer).display,
      mainOverflowY: getComputedStyle(main).overflowY,
      mainClipsContent: main.scrollHeight > main.clientHeight,
      bodyBackground: getComputedStyle(document.body).backgroundColor,
      headingColor: getComputedStyle(heading).color,
    };
  });

  expect(printed.headerDisplay).toBe("none");
  expect(printed.footerDisplay).toBe("none");
  expect(printed.mainOverflowY).toBe("visible");
  expect(printed.mainClipsContent).toBe(false);
  expect(printed.bodyBackground).toBe("rgb(255, 255, 255)");
  expect(printed.headingColor).toBe("rgb(17, 17, 17)");
  for (const position of experience.positions) {
    await expect(
      page.getByRole("heading", { level: 3, name: position.role, exact: true }).first(),
    ).toBeAttached();
  }
  // The download action, or the note shown without a PDF, is on the page but not printed.
  const download = page.getByText(
    resumeFile ? resumeCopy.download.label : resumeCopy.download.unavailable,
  );
  await expect(download).toHaveCount(1);
  await expect(download).toBeHidden();
});

for (const width of [320, 390, 768, 1024, 1366, 1440, 1920]) {
  test(`résumé and contact have no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const route of ["/resume", "/contact"]) {
      await page.goto(route);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow, route).toBe(false);
    }
  });
}

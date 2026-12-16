import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import {
  getAdditionalSkillGroups,
  getContactCopy,
  getExperience,
  getLogoCredits,
  getNavigationCopy,
  getQualifications,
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

// REVAMP_06: experience and qualifications on the left, skills on the right,
// and one reading order (the source order) on every width and on paper.
const additionalSkillGroups = formatContentForDisplay(getAdditionalSkillGroups());
const qualifications = getQualifications();
const LEFT_SECTIONS = [
  resumeCopy.experienceTitle,
  ...(qualifications.education.length > 0 ? [resumeCopy.educationTitle] : []),
  ...(qualifications.certifications.length > 0 ? [resumeCopy.certificationsTitle] : []),
  resumeCopy.projectsTitle,
];
const RIGHT_SECTIONS = [
  resumeCopy.skillsTitle,
  ...(additionalSkillGroups.length > 0 ? [resumeCopy.additionalSkillsTitle] : []),
  ...(getLogoCredits().length > 0 ? [resumeCopy.logoCreditsTitle] : []),
];

/** Each named résumé region's box, in the order given. */
async function measureRegions(page: import("@playwright/test").Page, names: string[]) {
  const boxes = [];
  for (const name of names) {
    const box = await page.getByRole("region", { name, exact: true }).boundingBox();
    if (!box) throw new Error(`The "${name}" section is not rendered`);
    boxes.push(box);
  }
  return boxes;
}

for (const size of [
  { width: 1920, height: 1080 },
  { width: 1536, height: 864 },
  { width: 1440, height: 900 },
]) {
  test(`at ${size.width}×${size.height} qualifications follow experience on the left and skills fill the right`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto("/resume");
    const left = await measureRegions(page, LEFT_SECTIONS);
    const right = await measureRegions(page, RIGHT_SECTIONS);
    const [experienceBox] = left;
    const [skillsBox] = right;
    if (!experienceBox || !skillsBox) throw new Error("The columns are not rendered");

    // Every left section starts at the experience card's left edge, below the one before.
    for (const [index, box] of left.entries()) {
      expect(box.x, LEFT_SECTIONS[index]).toBeCloseTo(experienceBox.x, 0);
      if (index > 0) expect(box.y).toBeGreaterThan(left[index - 1]?.y ?? 0);
    }
    // The skills column is to the right of the whole left column, in its own order.
    const leftEdgeOfRight = Math.min(...right.map((box) => box.x));
    for (const box of left) expect(box.x + box.width).toBeLessThan(leftEdgeOfRight);
    for (const [index, box] of right.entries()) {
      expect(box.x, RIGHT_SECTIONS[index]).toBeCloseTo(skillsBox.x, 0);
      if (index > 0) expect(box.y).toBeGreaterThan(right[index - 1]?.y ?? 0);
    }
    // Both columns start level: no column is pushed down or stretched to match.
    expect(skillsBox.y).toBeCloseTo(experienceBox.y, -1);
  });
}

for (const width of [390, 320]) {
  test(`on a ${width}px phone the sections follow the reading order`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/resume");
    const order = [...LEFT_SECTIONS, ...RIGHT_SECTIONS];
    const boxes = await measureRegions(page, order);
    for (const [index, box] of boxes.entries()) {
      if (index > 0) expect(box.y, order[index]).toBeGreaterThan(boxes[index - 1]?.y ?? 0);
    }
    // The visual order is the source order, so keyboard and screen readers agree.
    const headings = await page
      .getByRole("main")
      .getByRole("heading", { level: 2 })
      .allTextContents();
    expect(headings.filter((heading) => order.includes(heading))).toEqual(order);
  });
}

test("additional technical skills list each group's names as plain text", async ({ page }) => {
  test.skip(additionalSkillGroups.length === 0, "No additional skills are configured");
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/resume");
  const section = page.getByRole("region", { name: resumeCopy.additionalSkillsTitle, exact: true });
  for (const group of additionalSkillGroups) {
    await expect(section.getByRole("heading", { level: 3, name: group.label })).toBeVisible();
    const list = section.getByRole("list", { name: group.label, exact: true });
    await expect(list.getByRole("listitem")).toHaveText(group.skills);
  }
  // Practices and methods have no logos or icons.
  await expect(section.locator("img")).toHaveCount(0);
});

test("the logo credits close the skills column and open with the keyboard", async ({ page }) => {
  test.skip(getLogoCredits().length === 0, "No logo credits are configured");
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/resume");
  const credits = page.getByRole("region", { name: resumeCopy.logoCreditsTitle, exact: true });
  const toggle = credits.getByText(resumeCopy.logoCreditsShowAll);
  const notices = credits.locator("li");
  await expect(notices.first()).toBeHidden();

  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(notices.first()).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(notices.first()).toBeHidden();
});

test("the printed résumé lists both skill sections after the qualifications", async ({ page }) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/resume");
  await page.emulateMedia({ media: "print" });
  const printedHeadings = await page.evaluate(() =>
    [...document.querySelectorAll("main h2")]
      .filter((heading) => heading.getClientRects().length > 0)
      .map((heading) => heading.textContent),
  );
  // The credits notices do not print: the printed résumé shows no logos.
  expect(printedHeadings).toEqual([...LEFT_SECTIONS, ...RIGHT_SECTIONS.slice(0, -1)]);
  for (const group of additionalSkillGroups) {
    for (const skill of group.skills) {
      await expect(page.getByText(skill, { exact: true }).first()).toBeVisible();
    }
  }
});

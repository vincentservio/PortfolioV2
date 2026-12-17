import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import {
  getContactCopy,
  getEngineeringPractices,
  getExperience,
  getLogoCredits,
  getNavigationCopy,
  getQualifications,
  getResumeCopy,
  getResumeFile,
  getSkillCategories,
  getSocialLinks,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";

import { addLongContentFixture, chooseResumeCategory, measureShell, WCAG_TAGS } from "./helpers";

// The résumé (/resume) and contact (/contact) pages, against the static export.
// Each test sets its own viewport, so this file runs only in the desktop project.

const resumeCopy = getResumeCopy();
const contactCopy = getContactCopy();
const navigationCopy = getNavigationCopy();
const experience = formatContentForDisplay(getExperience());
const skills = formatContentForDisplay(getSkillCategories());
const practices = formatContentForDisplay(getEngineeringPractices());
const resumeFile = getResumeFile();
const contactMethods = getSocialLinks();
const resumeNavigationLabel =
  navigationCopy.primaryNavigation.items.find((item) => item.id === "resume")?.label ?? "";
const DESKTOP_WINDOW = { width: 1440, height: 900 };

test("the résumé shows every position and every category of both cards, with Résumé current", async ({
  page,
}) => {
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
  await expect(
    main
      .getByRole("region", { name: resumeCopy.skillsTitle, exact: true })
      .getByRole("tablist", { name: resumeCopy.skillsCategoriesLabel })
      .getByRole("tab"),
  ).toHaveText(skills.categories.map((category) => category.label));
  // REVAMP_07.1: the practices are topic buttons (two rows of four), in YAML order.
  await expect(
    main
      .getByRole("region", { name: resumeCopy.practicesTitle, exact: true })
      .getByRole("group", { name: resumeCopy.practicesCategoriesLabel })
      .getByRole("button"),
  ).toHaveText(practices.topics.map((topic) => topic.label));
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
    // REVAMP_07.1: without a PDF the résumé says nothing about one (contact still does).
    await expect(page.getByText(resumeCopy.download.unavailable)).toHaveCount(0);
    await expect(downloadLinks).toHaveCount(0);
    await page.goto("/contact");
    await expect(page.getByText(resumeCopy.download.unavailable)).toBeVisible();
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
  // The actions (download when configured, contact) are on the page but not printed.
  const contact = page.getByRole("main").getByText(resumeCopy.contactAction.label);
  await expect(contact).toHaveCount(1);
  await expect(contact).toBeHidden();
  if (resumeFile) await expect(page.getByText(resumeCopy.download.label)).toBeHidden();
});

for (const width of [320, 390, 599, 600, 768, 1023, 1024, 1279, 1280, 1366, 1440, 1920]) {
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

// REVAMP_07: an experience-first document beside a technical sidebar, and one
// reading order (the source order) on every width and on paper.
const qualifications = getQualifications();
const LEFT_SECTIONS = [
  resumeCopy.experienceTitle,
  ...(qualifications.education.length > 0 ? [resumeCopy.educationTitle] : []),
  ...(qualifications.certifications.length > 0 ? [resumeCopy.certificationsTitle] : []),
  resumeCopy.projectsTitle,
];
const RIGHT_SECTIONS = [
  resumeCopy.skillsTitle,
  resumeCopy.practicesTitle,
  ...(getLogoCredits().length > 0 ? [resumeCopy.logoCreditsTitle] : []),
];

/** Each named résumé region's box, in the order given. */
async function measureRegions(page: Page, names: string[]) {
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
  { width: 1280, height: 800 },
]) {
  test(`at ${size.width}×${size.height} the document fills 7 / 10 and the sidebar 3 / 10`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto("/resume");
    const left = await measureRegions(page, LEFT_SECTIONS);
    const right = await measureRegions(page, RIGHT_SECTIONS);
    const [experienceBox] = left;
    const [skillsBox] = right;
    if (!experienceBox || !skillsBox) throw new Error("The columns are not rendered");

    // Every left section starts at the same left edge, below the one before.
    for (const [index, box] of left.entries()) {
      expect(box.x, LEFT_SECTIONS[index]).toBeCloseTo(experienceBox.x, 0);
      if (index > 0) expect(box.y).toBeGreaterThan(left[index - 1]?.y ?? 0);
    }
    // The sidebar is to the right of the whole document, in its own order.
    const leftEdgeOfRight = Math.min(...right.map((box) => box.x));
    for (const box of left) expect(box.x + box.width).toBeLessThan(leftEdgeOfRight);
    for (const [index, box] of right.entries()) {
      expect(box.x, RIGHT_SECTIONS[index]).toBeCloseTo(skillsBox.x, 0);
      if (index > 0) expect(box.y).toBeGreaterThan(right[index - 1]?.y ?? 0);
    }
    // 7 : 3 of the width left after the gap, measured on the cards (the document
    // card is the experience section's parent, wider by its padding).
    const documentCard = await page
      .getByRole("region", { name: resumeCopy.experienceTitle, exact: true })
      .evaluate((section) => {
        const box = section.parentElement?.getBoundingClientRect();
        return { top: box?.top ?? 0, width: box?.width ?? 0 };
      });
    expect(documentCard.width / (documentCard.width + skillsBox.width)).toBeCloseTo(0.7, 2);
    // Both columns start level: no column is pushed down or stretched to match.
    expect(skillsBox.y).toBeCloseTo(documentCard.top, 0);
  });
}

for (const size of [
  { width: 1024, height: 768 },
  { width: 1194, height: 834 },
  { width: 1279, height: 800 },
]) {
  test(`at ${size.width}×${size.height} the two sidebar cards sit side by side below the document`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto("/resume");
    const [projectsBox] = await measureRegions(page, [resumeCopy.projectsTitle]);
    const [skillsBox, practicesBox] = await measureRegions(page, [
      resumeCopy.skillsTitle,
      resumeCopy.practicesTitle,
    ]);
    if (!projectsBox || !skillsBox || !practicesBox) throw new Error("Sections missing");

    expect(skillsBox.y).toBeGreaterThan(projectsBox.y + projectsBox.height);
    expect(practicesBox.y).toBeCloseTo(skillsBox.y, 0);
    expect(practicesBox.x).toBeGreaterThan(skillsBox.x + skillsBox.width);
    expect(practicesBox.width).toBeCloseTo(skillsBox.width, 0);
    // Both headings sit on one line (REVAMP_07.1: the practices card has topic
    // buttons, not a category list, so the old list-edge comparison no longer applies).
    const headingTops = await page.evaluate(() =>
      ["resume-skills", "resume-practices"].map(
        (id) => document.getElementById(id)?.getBoundingClientRect().top ?? -1,
      ),
    );
    expect(headingTops[1]).toBeCloseTo(headingTops[0] ?? 0, 0);
  });
}

// Each breakpoint boundary: the category list from 600 px, the select below it.
for (const { width, control } of [
  { width: 599, control: "select" },
  { width: 600, control: "tabs" },
  { width: 1023, control: "tabs" },
]) {
  test(`at ${width} px each card offers its category ${control}, and only that`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/resume");
    const card = page.getByRole("region", { name: resumeCopy.skillsTitle, exact: true });
    const tabList = card.getByRole("tablist", { name: resumeCopy.skillsCategoriesLabel });
    const select = card.getByRole("combobox", { name: resumeCopy.skillsCategoriesLabel });

    if (control === "select") {
      await expect(select).toBeVisible();
      await expect(tabList).toBeHidden();
    } else {
      await expect(tabList).toBeVisible();
      await expect(select).toBeHidden();
    }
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

/**
 * The names a card's displayed panels list: technologies, or practice titles.
 * One plain DOM evaluation: in Playwright's Firefox, evaluateAll after role
 * queries in the same page crashes the page (a test-tool issue, REVAMP_05).
 */
function readVisiblePanels(page: Page, cardName: string) {
  return page.evaluate((name) => {
    const card = [...document.querySelectorAll("section")].find(
      (section) => section.querySelector("h2")?.textContent === name,
    );
    const panels = [...(card?.querySelectorAll("[id*='-panel-']") ?? [])].filter(
      (panel) => panel.getClientRects().length > 0,
    );
    return panels.map((panel) =>
      [...panel.querySelectorAll(":scope > ul > li")].map(
        (item) => (item.querySelector("h3") ?? item).textContent?.trim() ?? "",
      ),
    );
  }, cardName);
}

for (const [viewport, name] of [
  [DESKTOP_WINDOW, "with the category list"],
  [{ width: 390, height: 844 }, "with the phone select"],
] as const) {
  test(`every category of both cards shows its own content ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/resume");
    const startPath = new URL(page.url()).pathname;
    // Next.js prefetches the route of each link that scrolls into view (on phones,
    // reaching the practices passes the project links). Let every link come into
    // view and settle first, so only requests caused by a selection remain.
    await page.waitForLoadState("networkidle");
    await page.evaluate(async () => {
      for (const section of document.querySelectorAll("main section")) {
        section.scrollIntoView();
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      window.scrollTo(0, 0);
      document.querySelector("main")?.scrollTo(0, 0);
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    const requests: string[] = [];
    // A selection must never navigate or fetch data. Logos load lazily the first
    // time their panel is shown, and Next.js may prefetch a route whose link
    // scrolls into view (an RSC request); neither is caused by the selection.
    page.on("request", (request) => {
      const isDataOrPage = ["document", "fetch", "xhr"].includes(request.resourceType());
      const isPrefetch = Boolean(request.headers()["rsc"]) || request.url().includes("_rsc=");
      if (isDataOrPage && !isPrefetch) requests.push(request.url());
    });

    const skillsCard = page.getByRole("region", { name: resumeCopy.skillsTitle, exact: true });
    for (const category of skills.categories) {
      await chooseResumeCategory(skillsCard, category.label);
      expect(await readVisiblePanels(page, resumeCopy.skillsTitle), category.label).toEqual([
        category.skills.map((skill) => skill.name),
      ]);
    }
    const practicesCard = page.getByRole("region", {
      name: resumeCopy.practicesTitle,
      exact: true,
    });
    for (const topic of practices.topics) {
      await practicesCard.getByRole("button", { name: topic.name, exact: true }).click();
      const rows = practicesCard.getByRole("region", { name: topic.name, exact: true });
      await expect(rows.getByRole("heading", { level: 3 })).toHaveText(
        topic.groups.map((group) => group.title),
      );
      for (const group of topic.groups) {
        if (group.summary) {
          await expect(
            rows.getByText(group.summary, { exact: true }).filter({ visible: true }),
          ).toHaveCount(1);
        }
      }
    }
    // Choosing a category is local: no navigation and no network request.
    expect(new URL(page.url()).pathname).toBe(startPath);
    expect(requests).toEqual([]);
  });
}

test("the two cards keep their own selection, which survives a change of layout", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/resume");
  const skillsCard = page.getByRole("region", { name: resumeCopy.skillsTitle, exact: true });
  const practicesCard = page.getByRole("region", { name: resumeCopy.practicesTitle, exact: true });
  const selectedTab = skillsCard.getByRole("tab", { selected: true });
  const pressedTopic = practicesCard.getByRole("button", { pressed: true });
  const [, secondSkills] = skills.categories;
  const defaultTopic = practices.topics.find((topic) => topic.id === practices.defaultTopicId);
  const otherTopic = practices.topics.find((topic) => topic.id !== practices.defaultTopicId);
  if (!secondSkills || !defaultTopic || !otherTopic) throw new Error("Needs two of each");

  await expect(selectedTab).toHaveText(
    skills.categories.find((category) => category.id === skills.defaultCategoryId)?.label ?? "",
  );
  await expect(pressedTopic).toHaveText(defaultTopic.label);

  await chooseResumeCategory(skillsCard, secondSkills.label);
  await expect(pressedTopic).toHaveText(defaultTopic.label);
  await practicesCard.getByRole("button", { name: otherTopic.name, exact: true }).click();
  await expect(selectedTab).toHaveText(secondSkills.label);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(skillsCard.getByRole("combobox")).toHaveValue(secondSkills.id);
  await expect(pressedTopic).toHaveText(otherTopic.label);
});

test("the category list works from the keyboard without losing focus or scroll", async ({
  page,
  browserName,
}) => {
  await page.setViewportSize(DESKTOP_WINDOW);
  await page.goto("/resume");
  const card = page.getByRole("region", { name: resumeCopy.skillsTitle, exact: true });
  const tabs = card.getByRole("tab");
  const selected = card.getByRole("tab", { selected: true });
  // The card at the top of main, so every tab is in view and main is scrolled.
  await card.evaluate((element) => element.scrollIntoView({ block: "start" }));
  const scrollBefore = await page.getByRole("main").evaluate((main) => main.scrollTop);
  expect(scrollBefore).toBeGreaterThan(0);

  await selected.focus();
  await page.keyboard.press("ArrowDown");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(tabs.last()).toBeFocused();
  await page.keyboard.press("Home");
  await expect(tabs.first()).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
  expect(await page.getByRole("main").evaluate((main) => main.scrollTop)).toBe(scrollBefore);

  // Tab moves on from the list into the visible panel, never into a hidden one.
  // WebKit's Tab skips such elements by default (WEBKIT_TAB_SKIPS_LINKS).
  if (browserName === "webkit") return;
  await page.keyboard.press("Tab");
  await expect(card.getByRole("tabpanel")).toBeFocused();
});

test("the logo credits close the sidebar and open with the keyboard", async ({ page }) => {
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

test("the printed résumé lists every category of both cards after the qualifications", async ({
  page,
}) => {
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

  const main = page.getByRole("main");
  // Neither the category lists nor the selects print.
  for (const control of await main.locator('[role="tablist"], select').all()) {
    await expect(control).toBeHidden();
  }
  // Every technology prints exactly once: Core stack repeats others and is left off.
  const skillsCard = main.getByRole("region", { name: resumeCopy.skillsTitle, exact: true });
  for (const category of skills.categories) {
    if (category.id === skills.coreStackId) continue;
    await expect(
      skillsCard.getByText(category.label, { exact: true }).filter({ visible: true }),
    ).toHaveCount(1);
    for (const skill of category.skills) {
      await expect(
        skillsCard.getByText(skill.name, { exact: true }).filter({ visible: true }),
        skill.name,
      ).toHaveCount(1);
    }
  }
  // REVAMP_07.1: every practice record prints once, with its description and
  // tags, under its category; the topics, Highlights and drawings never print.
  const practicesCard = main.getByRole("region", { name: resumeCopy.practicesTitle, exact: true });
  const printedOnce = (text: string) =>
    expect(
      practicesCard.getByText(text, { exact: true }).filter({ visible: true }),
      text,
    ).toHaveCount(1);
  for (const category of practices.categories) {
    // A label can also be a tag ("Product analytics"), so it prints at least once.
    await expect(
      practicesCard.getByText(category.label, { exact: true }).filter({ visible: true }),
    ).not.toHaveCount(0);
    for (const practice of category.practices) {
      await printedOnce(practice.title);
      if (practice.description) await printedOnce(practice.description);
      for (const tag of practice.tags ?? []) {
        await expect(
          practicesCard.getByText(tag, { exact: true }).filter({ visible: true }),
          tag,
        ).not.toHaveCount(0);
      }
    }
  }
  for (const topic of practices.topics) {
    await expect(practicesCard.getByRole("button", { name: topic.name, exact: true })).toBeHidden();
  }
  const curatedTitles = practices.topics[0]?.groups.map((group) => group.title) ?? [];
  for (const title of curatedTitles) {
    await expect(
      practicesCard.getByText(title, { exact: true }).filter({ visible: true }),
    ).toHaveCount(
      practices.categories.some((category) =>
        category.practices.some((practice) => practice.title === title),
      )
        ? 1
        : 0,
    );
  }
  // Nothing on paper is faded or still animating, and the page itself is white.
  const paper = await page.evaluate(() => ({
    animations: document.getAnimations().filter((animation) => animation.playState === "running")
      .length,
    faded: [...document.querySelectorAll("main *")].filter(
      (element) =>
        element.getClientRects().length > 0 && Number(getComputedStyle(element).opacity) < 1,
    ).length,
    rootBackground: getComputedStyle(document.documentElement).backgroundColor,
    skipLinkDisplay: getComputedStyle(document.querySelector("body > a") ?? document.body).display,
  }));
  expect(paper).toEqual({
    animations: 0,
    faded: 0,
    rootBackground: "rgb(255, 255, 255)",
    skipLinkDisplay: "none",
  });
});

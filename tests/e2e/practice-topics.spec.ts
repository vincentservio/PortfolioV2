import { expect, test, type Locator, type Page } from "@playwright/test";

import { getEngineeringPractices, getResumeCopy } from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";

// REVAMP_07.1: the Engineering practices topics, the résumé's in-page links and
// the Technical skills semantics, against the static export. Each test sets its
// own viewport, so this file runs only in the desktop projects.

const resumeCopy = getResumeCopy();
const practices = formatContentForDisplay(getEngineeringPractices());
const topics = practices.topics;
const defaultTopic = topics.find((topic) => topic.id === practices.defaultTopicId);
const MAX_DRIFT = 1;

const SIZES = [
  { name: "phone", width: 390, height: 844 },
  { name: "portrait tablet", width: 768, height: 1024 },
  { name: "landscape tablet", width: 1024, height: 768 },
  { name: "desktop", width: 1280, height: 800 },
  { name: "wide desktop", width: 1440, height: 900 },
];

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Everything that must not move when the topic changes: the practices card, its
 * buttons, the shown rows (and so the dividers between them), where each row's
 * text starts, the Technical skills card beside it, and the scroll positions.
 * One plain DOM evaluation (Playwright's Firefox dislikes many role queries).
 */
function measureTopics(page: Page) {
  return page.evaluate(() => {
    const box = (element: Element | null | undefined): Box => {
      const rect = element?.getBoundingClientRect();
      return {
        x: rect?.x ?? NaN,
        y: rect?.y ?? NaN,
        width: rect?.width ?? NaN,
        height: rect?.height ?? NaN,
      };
    };
    const card = document.getElementById("practices");
    const region = card?.querySelector("section[aria-label]");
    const shown = [...(region?.querySelectorAll(":scope > ul") ?? [])].filter(
      (list) => list.getAttribute("aria-hidden") !== "true",
    );
    const rows = [...(shown[0]?.querySelectorAll(":scope > li") ?? [])];
    const main = document.querySelector("main");
    return {
      shownCount: shown.length,
      regionName: region?.getAttribute("aria-label") ?? "",
      card: box(card),
      buttons: [...(card?.querySelectorAll("[role=group] button") ?? [])].map(box),
      rows: rows.map(box),
      textStarts: rows.map((row) => {
        const title = box(row.querySelector("h3"));
        return { x: title.x, y: title.y };
      }),
      skillsCard: box(document.getElementById("skills")),
      selectedSkill:
        document.querySelector('#skills [role="tab"][aria-selected="true"]')?.textContent ??
        (document.querySelector("#skills select") as HTMLSelectElement | null)?.value ??
        "",
      scroll: { main: main?.scrollTop ?? 0, window: window.scrollY },
    };
  });
}

type Geometry = Awaited<ReturnType<typeof measureTopics>>;

/** The largest difference between two measurements' positions and sizes. */
function measureDrift(before: Geometry, after: Geometry): number {
  const pick = (geometry: Geometry) => [
    geometry.card,
    ...geometry.buttons,
    ...geometry.rows,
    ...geometry.textStarts.map((start) => ({ ...start, width: 0, height: 0 })),
    geometry.skillsCard,
  ];
  const first = pick(before);
  const second = pick(after);
  expect(second).toHaveLength(first.length);
  return Math.max(
    ...first.flatMap((box, index) => {
      const other = second[index];
      return [
        Math.abs(box.x - (other?.x ?? NaN)),
        Math.abs(box.y - (other?.y ?? NaN)),
        Math.abs(box.width - (other?.width ?? NaN)),
        Math.abs(box.height - (other?.height ?? NaN)),
      ];
    }),
  );
}

/** True when two boxes share more than a hairline of area. */
function overlaps(a: Box, b: Box): boolean {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return width > 0.5 && height > 0.5;
}

function expectNoOverlap(boxes: Box[], what: string) {
  for (const [index, box] of boxes.entries()) {
    for (const other of boxes.slice(index + 1)) expect(overlaps(box, other), what).toBe(false);
  }
}

/** Loads the résumé with fonts settled and the practices card's controls in view. */
async function openPractices(page: Page) {
  await page.goto("/resume");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#practices").evaluate((card) => card.scrollIntoView({ block: "start" }));
}

/**
 * Chooses a topic from the keyboard, leaving focus on it. (WebKit, like Safari,
 * does not focus a button that is clicked, so a click would leave Tab elsewhere.)
 */
async function activate(button: Locator) {
  await button.focus();
  await button.press("Enter");
}

function topicButton(page: Page, name: string) {
  return page
    .getByRole("group", { name: resumeCopy.practicesCategoriesLabel })
    .getByRole("button", { name, exact: true });
}

for (const size of SIZES) {
  test(`on a ${size.name} (${size.width}×${size.height}) no topic moves the card, a button, a row or a divider`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(size);
    await openPractices(page);
    const start = await measureTopics(page);
    expect(start.regionName).toBe(defaultTopic?.name);
    expect(start.rows).toHaveLength(3);
    expect(Math.min(...start.buttons.map((button) => button.height))).toBeGreaterThanOrEqual(44);
    expectNoOverlap(start.buttons, "buttons");
    expectNoOverlap(start.rows, "rows");

    const results = [{ topic: defaultTopic?.id, drift: 0, geometry: start }];
    // Every topic, then back to the first (Highlights).
    for (const topic of [...topics, ...topics.slice(0, 1)]) {
      await topicButton(page, topic.name).click();
      await expect(topicButton(page, topic.name)).toHaveAttribute("aria-pressed", "true");
      const now = await measureTopics(page);
      const drift = measureDrift(start, now);
      results.push({ topic: topic.id, drift, geometry: now });
      expect(now.shownCount, topic.id).toBe(1);
      expect(now.regionName).toBe(topic.name);
      expect(drift, topic.id).toBeLessThanOrEqual(MAX_DRIFT);
      expect(now.scroll, topic.id).toEqual(start.scroll);
      expect(now.selectedSkill, topic.id).toBe(start.selectedSkill);
      expectNoOverlap(now.rows, "rows");
    }
    await testInfo.attach(`topic-geometry-${size.width}x${size.height}.json`, {
      body: JSON.stringify(results, null, 2),
      contentType: "application/json",
    });
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);
  });
}

test("the topics work from the keyboard: Tab, Enter, Space, arrows by row, Home and End", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPractices(page);
  const buttons = page
    .getByRole("group", { name: resumeCopy.practicesCategoriesLabel })
    .getByRole("button");
  const pressed = page
    .getByRole("group", { name: resumeCopy.practicesCategoriesLabel })
    .getByRole("button", { pressed: true });
  const scrollBefore = await page.getByRole("main").evaluate((main) => main.scrollTop);

  await buttons.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(buttons.nth(1)).toBeFocused();
  await expect(pressed).toHaveText(topics[1]?.label ?? "");
  await page.keyboard.press("ArrowDown");
  await expect(buttons.nth(5)).toBeFocused();
  await expect(pressed).toHaveText(topics[5]?.label ?? "");
  await page.keyboard.press("ArrowUp");
  await expect(buttons.nth(1)).toBeFocused();
  await page.keyboard.press("End");
  await expect(buttons.last()).toBeFocused();
  await expect(pressed).toHaveText(topics.at(-1)?.label ?? "");
  await page.keyboard.press("ArrowRight");
  await expect(buttons.first()).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(buttons.last()).toBeFocused();
  await page.keyboard.press("Home");
  await expect(pressed).toHaveText(topics[0]?.label ?? "");

  // Every button is its own Tab stop, chosen with Enter or Space.
  await page.keyboard.press("Tab");
  await expect(buttons.nth(1)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(pressed).toHaveText(topics[1]?.label ?? "");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(pressed).toHaveText(topics[2]?.label ?? "");
  expect(await page.getByRole("main").evaluate((main) => main.scrollTop)).toBe(scrollBefore);
});

// REVAMP_07.2: every button is its own Tab stop, so focus can rest on a button
// that is not selected. The arrow keys move from the focused button.
test("the arrow keys move from the focused button, not the selected one", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPractices(page);
  const buttons = page
    .getByRole("group", { name: resumeCopy.practicesCategoriesLabel })
    .getByRole("button");
  const pressed = page
    .getByRole("group", { name: resumeCopy.practicesCategoriesLabel })
    .getByRole("button", { pressed: true });
  async function expectAt(index: number) {
    await expect(buttons.nth(index)).toBeFocused();
    await expect(pressed).toHaveText(topics[index]?.label ?? "");
  }

  // Highlights, Tab to Frontend without choosing it, ArrowRight: Architecture.
  await activate(buttons.first());
  await page.keyboard.press("Tab");
  await expect(buttons.nth(1)).toBeFocused();
  await expect(pressed).toHaveText(topics[0]?.label ?? "");
  await page.keyboard.press("ArrowRight");
  await expectAt(2);

  // The last topic, Shift+Tab, ArrowLeft: two before it.
  await activate(buttons.last());
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("ArrowLeft");
  await expectAt(5);

  // Down and Up a row from an unselected focused button, in four columns.
  await activate(buttons.first());
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowDown");
  await expectAt(6);
  await activate(buttons.nth(1));
  await buttons.nth(4).focus();
  await page.keyboard.press("ArrowUp");
  await expectAt(0);
});

test("with 200 % text the arrow keys follow two columns from the focused button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/resume");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await page.evaluate(() => document.fonts.ready);
  const group = page.getByRole("group", { name: resumeCopy.practicesCategoriesLabel });
  const buttons = group.getByRole("button");
  const pressed = group.getByRole("button", { pressed: true });
  expect(
    await group.evaluate(
      (element) => getComputedStyle(element).gridTemplateColumns.split(" ").length,
    ),
  ).toBe(2);

  await activate(buttons.first());
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowDown");
  await expect(buttons.nth(3)).toBeFocused();
  await expect(pressed).toHaveText(topics[3]?.label ?? "");
  await buttons.nth(6).focus();
  await page.keyboard.press("ArrowDown");
  await expect(buttons.nth(0)).toBeFocused();
  await expect(pressed).toHaveText(topics[0]?.label ?? "");
});

test("the topics respond to touch", async ({ browser, browserName }) => {
  test.skip(browserName === "firefox", "Playwright's Firefox does not emulate touch");
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const page = await context.newPage();
  await openPractices(page);
  const start = await measureTopics(page);
  for (const topic of topics) {
    await topicButton(page, topic.name).tap();
    await expect(topicButton(page, topic.name)).toHaveAttribute("aria-pressed", "true");
    expect(measureDrift(start, await measureTopics(page)), topic.id).toBeLessThanOrEqual(MAX_DRIFT);
  }
  await context.close();
});

test("only the shown topic is in the accessibility tree", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPractices(page);
  const card = page.getByRole("region", { name: resumeCopy.practicesTitle, exact: true });

  for (const topic of [topics[1], topics[5]]) {
    if (!topic) continue;
    await topicButton(page, topic.name).click();
    const snapshot = await card.ariaSnapshot();
    for (const other of topics) {
      for (const group of other.groups) {
        const isShown = other.id === topic.id;
        // A title may repeat in another topic (Highlights); only check unique ones.
        const isUnique = !topic.groups.some((shownGroup) => shownGroup.title === group.title);
        if (isShown) expect(snapshot).toContain(`heading "${group.title}" [level=3]`);
        else if (isUnique) expect(snapshot).not.toContain(`heading "${group.title}" [level=3]`);
      }
    }
    // The drawings are decorative, and the hidden topics cannot take focus.
    expect(snapshot).not.toContain("img");
    const focusableHidden = await page.evaluate(
      () => document.querySelectorAll("#practices ul[aria-hidden='true']:not([inert])").length,
    );
    expect(focusableHidden).toBe(0);
  }
});

test("the longest supported copy grows the shared rows, and still nothing moves", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openPractices(page);
  const before = await measureTopics(page);
  // Test-only: a much longer summary in a hidden topic's first row.
  await page.evaluate(() => {
    const hidden = document.querySelector("#practices ul[aria-hidden='true'] > li p");
    if (hidden) hidden.textContent = `${hidden.textContent ?? ""} `.repeat(4);
  });
  const grown = await measureTopics(page);
  expect(grown.rows[0]?.height ?? 0).toBeGreaterThan((before.rows[0]?.height ?? 0) + 20);
  for (const topic of topics) {
    await topicButton(page, topic.name).click();
    expect(measureDrift(grown, await measureTopics(page)), topic.id).toBeLessThanOrEqual(MAX_DRIFT);
  }
});

test("with 200 % text the topics reflow without overflow and stay put", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/resume");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#practices").evaluate((card) => card.scrollIntoView({ block: "start" }));
  const start = await measureTopics(page);
  expectNoOverlap(start.buttons, "buttons");
  for (const topic of topics) {
    await topicButton(page, topic.name).click();
    expect(measureDrift(start, await measureTopics(page)), topic.id).toBeLessThanOrEqual(MAX_DRIFT);
  }
  const overflow = await page.evaluate(() => {
    const card = document.getElementById("practices");
    const clipped = [...(card?.querySelectorAll("button, h3, p, li") ?? [])].filter(
      // Inline boxes (the terms) have no clientWidth; Firefox still reports a scrollWidth.
      (element) =>
        getComputedStyle(element).display !== "inline" &&
        element.scrollWidth > element.clientWidth + 1,
    ).length;
    return {
      page: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      clipped,
    };
  });
  expect(overflow).toEqual({ page: false, clipped: 0 });
});

test("reduced motion removes the topic buttons' transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/resume");
  const durations = await page.evaluate(() =>
    [...document.querySelectorAll("#practices [role=group] button")].map(
      (button) => getComputedStyle(button).transitionDuration,
    ),
  );
  for (const duration of durations) expect(duration).toMatch(/^0s(, 0s)*$/);
});

// The in-page links (REVAMP_07.1).
const JUMP_TARGETS = [
  { id: "experience", label: resumeCopy.jumpLinks.experience },
  { id: "skills", label: resumeCopy.jumpLinks.skills },
  { id: "practices", label: resumeCopy.jumpLinks.practices },
  { id: "projects", label: resumeCopy.jumpLinks.projects },
];

for (const size of [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
]) {
  test(`at ${size.width} px the jump links reach each section, clear of the navigation`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto("/resume");
    const links = page.getByRole("navigation", { name: resumeCopy.jumpLinks.title });
    await expect(links.getByRole("link")).toHaveText(JUMP_TARGETS.map((target) => target.label));

    for (const target of JUMP_TARGETS) {
      const link = links.getByRole("link", { name: target.label, exact: true });
      const box = await link.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      await link.click();
      await expect.poll(() => new URL(page.url()).hash).toBe(`#${target.id}`);
      const top = await page.locator(`#${target.id}`).evaluate((section) => {
        const navigationTop =
          document.querySelector("nav[aria-label] ul")?.getBoundingClientRect().top ?? innerHeight;
        const rect = section.getBoundingClientRect();
        return {
          top: rect.top,
          navigationTop,
          scrolledToEnd: innerHeight + scrollY >= document.documentElement.scrollHeight - 1,
        };
      });
      // At the top of the window (the header is not fixed here), unless the page
      // cannot scroll any further, and never under the bottom navigation.
      if (!top.scrolledToEnd) expect(Math.abs(top.top - 16)).toBeLessThanOrEqual(2);
      expect(top.top).toBeLessThan(top.navigationTop);
      await page.goto("/resume");
    }
  });
}

test("a direct link to a section opens the résumé at that section", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/resume#skills");
  await page.waitForLoadState("networkidle");
  const top = await page
    .locator("#skills")
    .evaluate((section) => section.getBoundingClientRect().top);
  expect(Math.abs(top - 16)).toBeLessThanOrEqual(2);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/resume#practices");
  await page.waitForLoadState("networkidle");
  const desktopTop = await page.locator("#practices").evaluate((section) => {
    const main = document.querySelector("main")?.getBoundingClientRect();
    return section.getBoundingClientRect().top - (main?.top ?? 0);
  });
  // Main scrolls on desktop; the section is in view near its top.
  expect(desktopTop).toBeGreaterThanOrEqual(0);
  expect(desktopTop).toBeLessThan(200);
});

test("the jump links are only for narrow windows and never print", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/resume");
  const links = page.getByRole("navigation", { name: resumeCopy.jumpLinks.title });
  await expect(links).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(links).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(links).toBeHidden();
});

// Technical skills semantics follow the control that is displayed (REVAMP_07.1).
test("Technical skills uses tab roles with its list and a named region with its select", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/resume");
  await page.waitForLoadState("networkidle");
  const card = page.getByRole("region", { name: resumeCopy.skillsTitle, exact: true });
  const selectedTab = card.getByRole("tab", { selected: true });
  const selectedLabel = (await selectedTab.textContent()) ?? "";
  await expect(card.getByRole("tabpanel")).toHaveCount(1);
  await expect(card.getByRole("combobox")).toBeHidden();

  // Focus on the selected tab follows to the select when the layout changes.
  await selectedTab.focus();
  await page.setViewportSize({ width: 390, height: 844 });
  const select = card.getByRole("combobox", { name: resumeCopy.skillsCategoriesLabel });
  await expect(select).toBeVisible();
  await expect(select).toBeFocused();
  await expect(card.getByRole("tabpanel")).toHaveCount(0);
  await expect(card.getByRole("tab")).toHaveCount(0);
  await expect(card.getByRole("region", { name: selectedLabel, exact: true })).toBeVisible();
  const stops = await page.evaluate(
    () => document.querySelectorAll("#skills [id*='-panel-'][tabindex]").length,
  );
  expect(stops).toBe(0);

  // And back: tab roles again, focus on the selected tab, the same selection.
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(card.getByRole("tabpanel")).toHaveCount(1);
  await expect(card.getByRole("tab", { selected: true })).toHaveText(selectedLabel);
  await expect(card.getByRole("tab", { selected: true })).toBeFocused();
  const ids = await page.evaluate(() => {
    const all = [...document.querySelectorAll("[id]")].map((element) => element.id);
    return all.filter((id, index) => all.indexOf(id) !== index);
  });
  expect(ids).toEqual([]);
});

test("Technical skills labels keep 14 px and are never clipped at 1280 and 1366", async ({
  page,
}) => {
  for (const width of [1280, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/resume");
    const labels = await page.evaluate(() =>
      [...document.querySelectorAll("#skills [role=tab]")].map((tab) => {
        const label = tab.lastElementChild as HTMLElement;
        return {
          fontSize: getComputedStyle(label).fontSize,
          clipped:
            label.scrollWidth > label.clientWidth + 1 || tab.scrollWidth > tab.clientWidth + 1,
        };
      }),
    );
    for (const label of labels)
      expect(label, String(width)).toEqual({ fontSize: "14px", clipped: false });
  }
});

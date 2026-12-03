import { expect, test, type Locator, type Page } from "@playwright/test";

import {
  getCommonCopy,
  getOverviewCopy,
  getOverviewProjects,
  getPortrait,
  getProfile,
  getProjects,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";

import { getModuleClass } from "./helpers";

// The compact overview dashboard (BUILD_ORDER_03.2), measured with the real
// current content as the page displays it. Each test sets its own viewport,
// so this file runs only in the desktop project.

const copy = getOverviewCopy();
const profile = formatContentForDisplay(getProfile());
const { featuredProject } = formatContentForDisplay(getProjects());
const supportingProjects = formatContentForDisplay(getOverviewProjects());

// Every card on the dashboard, by its accessible name.
const SECTION_NAMES = [
  profile.headline,
  copy.metrics.label,
  copy.techStack.title,
  copy.experience.title,
  featuredProject.name,
  copy.philosophy.title,
];

// Targets where the whole dashboard must fit without scrolling.
const FIT_VIEWPORTS = [
  { width: 2560, height: 1440 },
  { width: 1920, height: 1080 },
  { width: 1680, height: 1050 },
  { width: 1600, height: 900 },
  { width: 1536, height: 864 },
  { width: 1440, height: 900 },
];

// Smaller windows may scroll inside main, but nothing may become unreachable.
const SCROLLING_VIEWPORTS = [
  { width: 1366, height: 768 },
  { width: 1280, height: 720 },
];

function measureMain(page: Page) {
  return page.getByRole("main").evaluate((main) => ({
    scrollHeight: main.scrollHeight,
    clientHeight: main.clientHeight,
  }));
}

/** Every element inside a card ends within the card, so no text spills out or is cut off. */
function findContentOutsideCard(card: Locator) {
  return card.evaluate((cardElement) => {
    const cardBox = cardElement.getBoundingClientRect();
    const outside = [...cardElement.querySelectorAll("*")].filter((element) => {
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return false;
      return (
        box.bottom > cardBox.bottom + 1 ||
        box.right > cardBox.right + 1 ||
        box.top < cardBox.top - 1 ||
        box.left < cardBox.left - 1
      );
    });
    return outside.map((element) => `${element.tagName}: ${element.textContent?.slice(0, 40)}`);
  });
}

function getCards(page: Page) {
  const main = page.getByRole("main");
  return [
    ...SECTION_NAMES.map((name) => ({
      name,
      card: main.getByRole("region", { name, exact: true }),
    })),
    ...supportingProjects.map((project) => ({
      name: project.name,
      card: main
        .getByRole("article")
        .filter({ has: page.getByRole("heading", { name: project.name, exact: true }) }),
    })),
  ];
}

async function expectFullyInsideMain(page: Page, name: string) {
  const isInside = await page
    .getByRole("main")
    .getByRole("region", { name, exact: true })
    .evaluate((region) => {
      const main = region.closest("main");
      if (!main) return false;
      const box = region.getBoundingClientRect();
      const mainBox = main.getBoundingClientRect();
      return box.top >= mainBox.top - 1 && box.bottom <= mainBox.bottom + 1;
    });
  expect(isInside, name).toBe(true);
}

for (const viewport of FIT_VIEWPORTS) {
  test(`the whole dashboard fits without scrolling at ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const main = await measureMain(page);
    expect(main.scrollHeight, "main must not need to scroll").toBeLessThanOrEqual(
      main.clientHeight,
    );

    for (const name of SECTION_NAMES) await expectFullyInsideMain(page, name);
    for (const { name, card } of getCards(page)) {
      await expect(card, name).toBeInViewport({ ratio: 1 });
      expect(await findContentOutsideCard(card), name).toEqual([]);
    }

    const footerBox = await page.getByRole("contentinfo").boundingBox();
    expect(footerBox).not.toBeNull();
    if (footerBox) expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(viewport.height);
  });
}

for (const viewport of SCROLLING_VIEWPORTS) {
  test(`at ${viewport.width}×${viewport.height} main scrolls and every section stays reachable`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");

    const main = await measureMain(page);
    expect(main.scrollHeight).toBeGreaterThanOrEqual(main.clientHeight);

    for (const { name, card } of getCards(page)) {
      await card.scrollIntoViewIfNeeded();
      await expect(card, name).toBeInViewport();
      expect(await findContentOutsideCard(card), name).toEqual([]);
    }
    await expect(page.getByRole("contentinfo")).toBeInViewport();
  });
}

test("on a phone the dashboard scrolls with the page and every section is reachable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const scrollsWithPage = await page.evaluate(
    () => document.documentElement.scrollHeight > window.innerHeight,
  );
  expect(scrollsWithPage).toBe(true);
  for (const { name, card } of getCards(page)) {
    await card.scrollIntoViewIfNeeded();
    await expect(card, name).toBeInViewport();
  }
});

test("the portrait area shows the photograph, or the placeholder until there is one", async ({
  page,
}) => {
  const portrait = getPortrait();
  await page.goto("/");

  await expect(page.getByText(copy.profile.portraitPlaceholderLabel)).toHaveCount(
    portrait.src ? 0 : 1,
  );
  const photograph = page.getByRole("main").getByRole("img", { name: portrait.alt, exact: true });
  await expect(photograph).toHaveCount(portrait.src ? 1 : 0);
  if (portrait.src) {
    // naturalWidth is 0 when the file is missing or is not an image.
    await expect
      .poll(() => photograph.evaluate((image) => (image as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
  }
});

// A tall phone photograph, drawn for the test: 900 × 1600.
const TALL_PHOTOGRAPH = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1600"><rect width="900" height="1600" fill="gray"/></svg>',
)}`;

/** Puts a placeholder or a photograph in the real portrait frame, in the test browser only. */
async function replacePortrait(page: Page, frame: Locator, content: "placeholder" | "photograph") {
  await page.waitForLoadState("networkidle");
  const className = await getModuleClass(
    page,
    content === "placeholder" ? "portraitPlaceholder" : "portrait",
  );
  await frame.evaluate(
    async (element, fixture) => {
      if (fixture.photograph) {
        const image = document.createElement("img");
        image.className = fixture.className;
        image.width = 400;
        image.height = 480;
        image.src = fixture.photograph;
        element.replaceChildren(image);
        await image.decode();
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = fixture.className;
        placeholder.textContent = fixture.label;
        element.replaceChildren(placeholder);
      }
    },
    {
      className,
      label: copy.profile.portraitPlaceholderLabel,
      photograph: content === "photograph" ? TALL_PHOTOGRAPH : null,
    },
  );
}

async function getPortraitFrame(page: Page) {
  return page.locator(`main .${await getModuleClass(page, "portraitFrame")}`);
}

// Regression: a stretched portrait frame with a fixed aspect ratio once grew
// wider than its column on small screens and covered the headline. Checked with
// the current content, and with a placeholder and a photograph whatever it has.
for (const width of [320, 390, 768]) {
  test(`at ${width}px the portrait never overlaps the headline`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const frame = await getPortraitFrame(page);

    for (const content of ["current", "placeholder", "photograph"] as const) {
      if (content !== "current") await replacePortrait(page, frame, content);
      const portraitBox = await frame.boundingBox();
      const headlineBox = await page.getByRole("heading", { level: 1 }).boundingBox();
      if (!portraitBox || !headlineBox) throw new Error("The profile is not rendered");
      expect(portraitBox.width, content).toBeGreaterThan(0);
      expect(portraitBox.x + portraitBox.width, content).toBeLessThanOrEqual(headlineBox.x);
    }
  });
}

// Regression (CONTENT_COMPLETION_02): finished content once made the first row
// taller than the window. These compare heights, so they hold for any content.
for (const viewport of FIT_VIEWPORTS) {
  test(`a tall photograph never stretches its card at ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const frame = await getPortraitFrame(page);

    await replacePortrait(page, frame, "placeholder");
    const placeholderBox = await frame.boundingBox();
    await replacePortrait(page, frame, "photograph");
    const photographBox = await frame.boundingBox();

    expect(photographBox).not.toBeNull();
    expect(photographBox).toEqual(placeholderBox);
  });
}

test("in a short window, evidence links keep their touch target without growing the tiles", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1536, height: 864 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const { evidence } = getCommonCopy();
  const evidenceClass = await getModuleClass(page, "evidence");
  const verifiedClass = await getModuleClass(page, "verified");
  const verifiedTextClass = await getModuleClass(page, "verifiedText");

  const result = await page
    .getByRole("main")
    .getByRole("region", { name: copy.metrics.label, exact: true })
    .getByRole("list")
    .evaluate(
      (list, fixture) => {
        // The natural height of the tiles, not the height the dashboard row gives them.
        list.style.height = "auto";
        list.style.alignSelf = "start";
        for (const name of [fixture.evidenceClass, fixture.verifiedClass]) {
          for (const badge of list.querySelectorAll(`.${name}`)) badge.remove();
        }
        const heightWithout = list.getBoundingClientRect().height;

        const links = [...list.children].map((tile) => {
          const link = document.createElement("a");
          link.href = "#evidence";
          link.className = fixture.evidenceClass;
          // The same markup as ProjectMetrics: a check icon and the label as hidden text.
          const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          icon.setAttribute("width", "18");
          icon.setAttribute("height", "18");
          const text = document.createElement("span");
          text.className = fixture.verifiedTextClass;
          text.textContent = fixture.label;
          link.append(icon, text);
          tile.append(link);
          return link;
        });
        return {
          growth: list.getBoundingClientRect().height - heightWithout,
          linkHeights: links.map((link) => link.getBoundingClientRect().height),
        };
      },
      { evidenceClass, verifiedClass, verifiedTextClass, label: evidence.verifiedLabel },
    );

  expect(result.linkHeights.length).toBeGreaterThan(0);
  for (const height of result.linkHeights) expect(height).toBeGreaterThanOrEqual(44);
  // Before the fix, each row of tiles grew by 44px.
  expect(result.growth).toBeLessThanOrEqual(8);
});

// Controlled: the lower row with zero, one or two supporting projects, using
// copies of a real card in the test browser only, whatever the selection is
// today. The row sits in the main column beside the sidebar (V2), and every
// visual row of cards spans the whole lower row: no empty cell, no gap.
for (const count of [0, 1, 2]) {
  test(`with ${count} supporting projects the lower row has no gaps`, async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const classes = {
      row: await getModuleClass(page, "lowerRow"),
      main: await getModuleClass(page, "primaryColumn"),
    };
    await page.evaluate(
      ({ cardCount, names }) => {
        const row = document.querySelector(`.${names.row}`);
        const philosophy = row?.lastElementChild;
        if (!row || !philosophy) throw new Error("The lower row is not rendered");
        for (const card of row.querySelectorAll(":scope > article")) card.remove();
        for (let index = 0; index < cardCount; index += 1) {
          // A stand-in card: the philosophy card's markup without its id.
          const card = philosophy.cloneNode(true) as Element;
          for (const element of [card, ...card.querySelectorAll("[id]")])
            element.removeAttribute("id");
          card.removeAttribute("aria-labelledby");
          philosophy.before(card);
        }
      },
      { cardCount: count, names: classes },
    );

    for (const width of [768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const { row, main, rows } = await page.evaluate((names) => {
        const rowElement = document.querySelector(`.${names.row}`);
        const mainElement = document.querySelector(`.${names.main}`);
        if (!rowElement || !mainElement) throw new Error("The overview is not rendered");
        const box = (element: Element) => {
          const { left, right } = element.getBoundingClientRect();
          return { left, right };
        };
        // The left and right edges of each visual row, by its top position.
        const edges = new Map<number, { left: number; right: number }>();
        for (const card of rowElement.children) {
          const cardBox = card.getBoundingClientRect();
          const key = Math.round(cardBox.top);
          const current = edges.get(key);
          edges.set(key, {
            left: Math.min(current?.left ?? cardBox.left, cardBox.left),
            right: Math.max(current?.right ?? cardBox.right, cardBox.right),
          });
        }
        return { row: box(rowElement), main: box(mainElement), rows: [...edges.values()] };
      }, classes);

      // The lower row belongs to the main column.
      expect(row.left, `at ${width}px`).toBeCloseTo(main.left, 0);
      expect(row.right, `at ${width}px`).toBeCloseTo(main.right, 0);
      // From 1280px it is one row; below, rows of two. Every row fills the lower row.
      if (width >= 1280) expect(rows).toHaveLength(1);
      for (const visualRow of rows) {
        expect(visualRow.left, `at ${width}px`).toBeCloseTo(row.left, 0);
        expect(visualRow.right, `at ${width}px`).toBeCloseTo(row.right, 0);
      }
    }
  });
}

// REVAMP_02.1: the verified badge is an icon; its label must reach sighted
// keyboard users too, not only mouse users through the title tooltip. Uses a
// badge built with the real classes, whatever the content's claim statuses are.
test("a verified-evidence badge shows its label on keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 864 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const { evidence } = getCommonCopy();
  const classes = {
    evidence: await getModuleClass(page, "evidence"),
    text: await getModuleClass(page, "verifiedText"),
  };
  await page
    .getByRole("main")
    .getByRole("region", { name: copy.metrics.label, exact: true })
    .getByRole("listitem")
    .first()
    .evaluate(
      (tile, fixture) => {
        const link = document.createElement("a");
        link.href = "#evidence";
        link.id = "evidence-fixture";
        link.className = fixture.evidence;
        link.title = fixture.label;
        const text = document.createElement("span");
        text.className = fixture.text;
        text.textContent = fixture.label;
        link.append(text);
        tile.append(link);
      },
      { ...classes, label: evidence.verifiedLabel },
    );
  const link = page.locator("#evidence-fixture");
  await expect(link).toHaveAccessibleName(evidence.verifiedLabel);

  // Hidden until focused (it takes no space in the grid).
  const hiddenBox = await link.locator("span").boundingBox();
  expect(hiddenBox?.width ?? 0).toBeLessThanOrEqual(1);

  // Keyboard focus: a key press first, so the browser treats focus as keyboard focus.
  await page.keyboard.press("Shift");
  await link.focus();
  const state = await link.evaluate((element) => {
    const label = element.querySelector("span");
    const labelBox = label?.getBoundingClientRect();
    const linkBox = element.getBoundingClientRect();
    return {
      focusVisible: element.matches(":focus-visible"),
      outline: getComputedStyle(element).outlineStyle,
      labelWidth: labelBox?.width ?? 0,
      linkHeight: linkBox.height,
      linkWidth: linkBox.width,
    };
  });
  expect(state.focusVisible).toBe(true);
  expect(state.outline).not.toBe("none");
  expect(state.labelWidth).toBeGreaterThan(40);
  expect(state.linkHeight).toBeGreaterThanOrEqual(44);
  expect(state.linkWidth).toBeGreaterThanOrEqual(44);
});

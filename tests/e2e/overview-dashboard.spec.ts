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
  copy.moreProjects.title,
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
          link.textContent = fixture.label;
          tile.append(link);
          return link;
        });
        return {
          growth: list.getBoundingClientRect().height - heightWithout,
          linkHeights: links.map((link) => link.getBoundingClientRect().height),
        };
      },
      { evidenceClass, verifiedClass, label: evidence.verifiedLabel },
    );

  expect(result.linkHeights.length).toBeGreaterThan(0);
  for (const height of result.linkHeights) expect(height).toBeGreaterThanOrEqual(44);
  // Before the fix, each row of tiles grew by 44px.
  expect(result.growth).toBeLessThanOrEqual(8);
});

// Controlled: the last row with zero, one or two supporting projects, using
// copies of a real card in the test browser only, whatever the selection is today.
for (const count of [0, 1, 2]) {
  test(`with ${count} supporting projects the last row has no gaps`, async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const classes = {
      grid: await getModuleClass(page, "dashboard"),
      more: await getModuleClass(page, "moreProjectsArea"),
      project: await getModuleClass(page, "projectArea"),
      none: await getModuleClass(page, "withoutSupportingProjects"),
      one: await getModuleClass(page, "withOneSupportingProject"),
    };
    await page.evaluate(
      ({ cardCount, names }) => {
        const grid = document.querySelector(`.${names.grid}`);
        const more = document.querySelector(`.${names.more}`);
        if (!grid || !more) throw new Error("The last row is not rendered");
        for (const card of grid.querySelectorAll(`.${names.project}`)) card.remove();
        for (let index = 0; index < cardCount; index += 1) {
          const card = more.cloneNode(true) as Element;
          card.classList.replace(names.more, names.project);
          more.after(card);
        }
        grid.classList.toggle(names.none, cardCount === 0);
        grid.classList.toggle(names.one, cardCount === 1);
      },
      { cardCount: count, names: classes },
    );

    for (const width of [768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const { left, right, rows } = await page.evaluate((names) => {
        const grid = document.querySelector(`.${names.grid}`);
        if (!grid) throw new Error("The dashboard is not rendered");
        const gridBox = grid.getBoundingClientRect();
        const cards = [...grid.children];
        const firstCard = cards.findIndex((card) => card.classList.contains(names.more));
        // The left and right edges of each visual row, by its top position.
        const edges = new Map<number, { left: number; right: number }>();
        for (const card of cards.slice(firstCard)) {
          const box = card.getBoundingClientRect();
          const row = edges.get(Math.round(box.top));
          edges.set(Math.round(box.top), {
            left: Math.min(row?.left ?? box.left, box.left),
            right: Math.max(row?.right ?? box.right, box.right),
          });
        }
        return { left: gridBox.left, right: gridBox.right, rows: [...edges.values()] };
      }, classes);

      // From 1024px it is one row; on a tablet it may be two. Every row fills the grid.
      if (width >= 1024) expect(rows).toHaveLength(1);
      for (const row of rows) {
        expect(row.left, `at ${width}px`).toBeCloseTo(left, 0);
        expect(row.right, `at ${width}px`).toBeCloseTo(right, 0);
      }
    }
  });
}

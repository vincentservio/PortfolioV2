import { expect, test, type Page } from "@playwright/test";

import {
  getArticles,
  getCommonCopy,
  getDemos,
  getLogoCredits,
  getOverviewCopy,
  getOverviewSkills,
  getProjects,
  getResumeCopy,
  getSkillCategories,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import {
  getArticlePath,
  getDemoPath,
  getProjectPath,
  LOGO_CREDITS_ID,
} from "@/lib/content/schemas";

import { chooseResumeCategory } from "./helpers";

// REVAMP_04: every image a page shows is a real, decodable file served by the
// site itself (technology logos, demonstration posters, screenshots), and the
// overview and the résumé show the same configured logo for the same skill.
// Runs with whatever content is in the repository: the owner's or a synthetic scenario.

const { projects } = getProjects();
const ROUTES = [
  "/",
  "/projects",
  ...projects.map((project) => getProjectPath(project.slug)),
  "/demos",
  ...getDemos().map((demo) => getDemoPath(demo.slug)),
  "/writing",
  ...getArticles().articles.map((article) => getArticlePath(article.slug)),
  "/resume",
  "/contact",
];
const overviewSkills = formatContentForDisplay(getOverviewSkills());
const skillCategories = formatContentForDisplay(getSkillCategories());
const logoCredits = getLogoCredits();
const overviewCopy = getOverviewCopy();
const resumeCopy = getResumeCopy();
const commonCopy = getCommonCopy();

/** Every image source on the page: <img> (lazy ones included) and video posters. */
function collectImageSources(page: Page) {
  return page.evaluate(() => [
    ...new Set([
      ...[...document.querySelectorAll("img")].map((image) => image.currentSrc || image.src),
      ...[...document.querySelectorAll("video[poster]")].map(
        (video) => (video as HTMLVideoElement).poster,
      ),
    ]),
  ]);
}

/** The sources the browser cannot decode as an image (missing, empty or not an image). */
function findUndecodableImages(page: Page, sources: string[]) {
  return page.evaluate(async (urls) => {
    const failures: string[] = [];
    for (const url of urls) {
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
        if (image.naturalWidth === 0) failures.push(url);
      } catch {
        failures.push(url);
      }
    }
    return failures;
  }, sources);
}

for (const route of ROUTES) {
  test(`${route}: every image loads from this site`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL ?? "http://localhost").origin;
    const externalRequests: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (!url.startsWith("data:") && new URL(url).origin !== origin) externalRequests.push(url);
    });

    await page.goto(route);
    const sources = await collectImageSources(page);

    for (const source of sources) expect(new URL(source).origin, source).toBe(origin);
    expect(await findUndecodableImages(page, sources)).toEqual([]);
    expect(externalRequests).toEqual([]);
  });
}

test("the overview and the résumé show the same logo for each skill", async ({ page }) => {
  await page.goto("/");
  const coreSkills = page.getByRole("region", { name: overviewCopy.techStack.title });
  for (const skill of overviewSkills) {
    const item = coreSkills
      .getByRole("listitem")
      .filter({ has: page.getByText(skill.name, { exact: true }) });
    const logo = item.locator("img");
    if (skill.logoSrc) {
      await expect(logo).toHaveAttribute("src", skill.logoSrc);
      await expect(logo).toHaveAttribute("alt", "");
      await expect(logo).toBeVisible();
    } else {
      await expect(logo).toHaveCount(0);
    }
  }

  await page.goto("/resume");
  const skills = page.getByRole("region", { name: resumeCopy.skillsTitle, exact: true });
  // REVAMP_07: one category at a time, so each is chosen before it is checked.
  for (const group of skillCategories.categories) {
    await chooseResumeCategory(skills, group.label);
    const list = skills.getByRole("list", { name: group.label, exact: true });
    await expect(list.getByRole("listitem")).toHaveCount(group.skills.length);
    for (const skill of group.skills) {
      // An exact name, so "Git" never also finds "GitHub Actions".
      const item = list
        .getByRole("listitem")
        .filter({ has: page.getByText(skill.name, { exact: true }) });
      // The whole name is the item's text: the logo adds nothing to read.
      await expect(item).toHaveText(skill.name);
      if (skill.logoSrc) {
        await expect(item.locator("img")).toHaveAttribute("src", skill.logoSrc);
        await expect(item.locator("img")).toHaveAttribute("alt", "");
        await expect(item.locator("[data-visual]")).toHaveAttribute(
          "data-visual",
          skill.kind ?? "",
        );
      } else {
        await expect(item.locator("img")).toHaveCount(0);
      }
      // A logo its owner allows only as a link is a link to the project home page,
      // named after the skill; every other logo and icon is a plain image.
      if (skill.link) {
        await expect(item.getByRole("link", { name: skill.name, exact: true })).toHaveAttribute(
          "href",
          skill.link,
        );
      } else {
        await expect(item.getByRole("link")).toHaveCount(0);
      }
      if (skill.symbol) {
        await expect(item.locator("[data-symbol]")).toHaveAttribute("data-symbol", skill.symbol);
      }
    }
  }
  // The shared configuration: an overview skill has the same logo on the résumé.
  const resumeLogos = new Map(
    skillCategories.categories
      .flatMap((group) => group.skills)
      .map((skill) => [skill.name, skill.logoSrc]),
  );
  for (const skill of overviewSkills) expect(resumeLogos.get(skill.name)).toBe(skill.logoSrc);
});

test("the printed résumé keeps every skill name and leaves out logos and credits", async ({
  page,
}) => {
  await page.goto("/resume");
  await page.emulateMedia({ media: "print" });
  const skills = page.getByRole("region", { name: resumeCopy.skillsTitle, exact: true });

  // Every category prints; Core stack only repeats them, so it is left off paper.
  for (const group of skillCategories.categories) {
    for (const skill of group.skills) {
      await expect(
        skills.getByText(skill.name, { exact: true }).filter({ visible: true }),
      ).toHaveCount(1);
    }
  }
  for (const logo of await skills.locator("img").all()) await expect(logo).toBeHidden();
  // Logo links and trademark symbols go with their logos.
  for (const link of await skills.getByRole("link").all()) await expect(link).toBeHidden();
  for (const symbol of await skills.locator("[data-symbol]").all()) {
    await expect(symbol).toBeHidden();
  }
  await expect(page.locator(`#${LOGO_CREDITS_ID}`)).toBeHidden();
});

/**
 * Rows of a skills region (found by its heading) that overflow, and the rendered
 * size of every logo or icon in its displayed rows. One plain DOM evaluation: in
 * Playwright's Firefox, evaluateAll after role queries in the same page crashes
 * the page (a test-tool issue, also before REVAMP_07).
 */
function measureSkillRows(page: Page, regionName: string) {
  return page.evaluate((name) => {
    const region = [...document.querySelectorAll("section")].find((section) => {
      const headingId = section.getAttribute("aria-labelledby");
      return headingId !== null && document.getElementById(headingId)?.textContent === name;
    });
    const items = [...(region?.querySelectorAll("li") ?? [])].filter(
      (item) => item.getClientRects().length > 0,
    );
    return {
      overflowing: items.flatMap((item) => {
        const box = item.getBoundingClientRect();
        const children = [...item.querySelectorAll("img, span")].map((child) =>
          child.getBoundingClientRect(),
        );
        const outside = children.some(
          (child) => child.left < box.left - 0.5 || child.right > box.right + 0.5,
        );
        return item.scrollWidth > item.clientWidth || outside ? [item.textContent] : [];
      }),
      imageSizes: items.flatMap((item) =>
        [...item.querySelectorAll("img")].map((image) => {
          const { width: imageWidth, height } = image.getBoundingClientRect();
          return { skill: item.textContent, width: imageWidth, height };
        }),
      ),
    };
  }, regionName);
}

// FINAL_REFINEMENT_01: the full set of logos and icons fits the narrowest phones.
// REVAMP_07: the résumé shows one category at a time, so each is checked in turn,
// on a fresh page.
for (const width of [320, 390]) {
  test(`every skill and its logo or icon fits at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const views = [
      { route: "/", name: overviewCopy.techStack.title, category: null },
      ...skillCategories.categories.map((category) => ({
        route: "/resume",
        name: resumeCopy.skillsTitle,
        category: category.label,
      })),
    ];
    for (const { route, name, category } of views) {
      await page.goto(route);
      const region = page.getByRole("region", { name, exact: true });
      if (category) await chooseResumeCategory(region, category);
      const label = category ?? route;
      const { overflowing, imageSizes } = await measureSkillRows(page, name);
      expect(overflowing, label).toEqual([]);
      // Every image is the 20 px slot, whatever the file's own aspect ratio.
      expect(imageSizes.length, label).toBeGreaterThan(0);
      for (const { skill, width: imageWidth, height } of imageSizes) {
        expect(imageWidth, skill ?? "").toBeCloseTo(20, 0);
        expect(height, skill ?? "").toBeCloseTo(20, 0);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    }
  });
}

test("the footer links to the logo credits only when logos need them", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const creditsLink = page
    .getByRole("contentinfo")
    .getByRole("link", { name: commonCopy.footer.logoCreditsLabel });

  if (logoCredits.length === 0) {
    await expect(creditsLink).toHaveCount(0);
    return;
  }
  await creditsLink.click();
  await expect(page).toHaveURL(new RegExp(`/resume#${LOGO_CREDITS_ID}$`));
  const credits = page.locator(`#${LOGO_CREDITS_ID}`);
  await expect(credits).toBeInViewport();
  // REVAMP_06: a short summary is shown, and every notice is one control away.
  await expect(credits.getByText(resumeCopy.logoCreditsSummary)).toBeVisible();
  // Located as elements: while closed, the notices are not in the accessibility tree.
  const notices = credits.locator("li");
  await expect(notices).toHaveCount(logoCredits.length);
  await expect(notices.first()).toBeHidden();
  await credits.getByText(resumeCopy.logoCreditsShowAll).click();
  for (const notice of await notices.all()) await expect(notice).toBeVisible();
  await expect(notices).toHaveText(logoCredits);
});

// The decorative particle backdrop (Overview) either runs, covering the window,
// or is absent: never a half-started canvas or a logged engine error. It is
// absent with reduced motion and where OffscreenCanvas is missing (REVAMP_05).
test("the decorative backdrop runs or is absent, without errors", async ({ page }) => {
  const particleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("tsParticles")) particleErrors.push(message.text());
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const readBackdrop = () =>
    page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      const box = canvas?.getBoundingClientRect();
      return {
        present: canvas !== null,
        supported: typeof OffscreenCanvas === "function",
        coversWindow: box
          ? box.width >= window.innerWidth - 1 && box.height >= window.innerHeight - 1
          : false,
      };
    });
  // The engine starts after hydration, so wait for it where it is supported.
  await expect
    .poll(async () => {
      const { present, supported } = await readBackdrop();
      return present === supported;
    })
    .toBe(true);
  const backdrop = await readBackdrop();
  if (backdrop.present) expect(backdrop.coversWindow).toBe(true);
  expect(particleErrors).toEqual([]);
});

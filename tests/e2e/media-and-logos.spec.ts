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
  getSkillGroups,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import {
  getArticlePath,
  getDemoPath,
  getProjectPath,
  LOGO_CREDITS_ID,
} from "@/lib/content/schemas";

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
const skillGroups = formatContentForDisplay(getSkillGroups());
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
  for (const group of skillGroups) {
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
      } else {
        await expect(item.locator("img")).toHaveCount(0);
      }
    }
  }
  // The shared configuration: an overview skill has the same logo on the résumé.
  const resumeLogos = new Map(
    skillGroups.flatMap((group) => group.skills).map((skill) => [skill.name, skill.logoSrc]),
  );
  for (const skill of overviewSkills) expect(resumeLogos.get(skill.name)).toBe(skill.logoSrc);
});

test("the printed résumé keeps every skill name and leaves out logos and credits", async ({
  page,
}) => {
  await page.goto("/resume");
  await page.emulateMedia({ media: "print" });
  const skills = page.getByRole("region", { name: resumeCopy.skillsTitle, exact: true });

  for (const group of skillGroups) {
    for (const skill of group.skills) {
      await expect(skills.getByText(skill.name, { exact: true })).toBeVisible();
    }
  }
  for (const logo of await skills.locator("img").all()) await expect(logo).toBeHidden();
  await expect(page.locator(`#${LOGO_CREDITS_ID}`)).toBeHidden();
});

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
  await expect(credits.getByRole("listitem")).toHaveCount(logoCredits.length);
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

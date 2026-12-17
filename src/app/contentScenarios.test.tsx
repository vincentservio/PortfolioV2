import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getCommonCopy,
  getContactCopy,
  getDemosCopy,
  getOverviewCopy,
  getProjectsCopy,
  getResumeCopy,
  getWritingCopy,
} from "@/lib/content/loadContent";
import { LOGO_CREDITS_ID, PRIMARY_NAVIGATION_ROUTES } from "@/lib/content/schemas";

import {
  createCompletedContent,
  createFocusedLaunchContent,
  PRIVATE_EVIDENCE_NOTE,
  SYNTHETIC_ICONS,
  SYNTHETIC_LINKED_LOGO,
  SYNTHETIC_LOGOS,
  SYNTHETIC_SYMBOL_LOGO,
  writeContent,
  type TestContent,
} from "../../tests/fixtures/completedContent";

// Controlled scenarios: the real routes, loaders and schemas with synthetic
// content, so each state (planned or available, missing or configured) is
// always tested, whatever content/ says today. page.test.tsx and the browser
// tests check the actual content.

// The interface copy is the repository's own, so labels are read, never hardcoded.
const { evidence, longForm } = getCommonCopy();
const overviewCopy = getOverviewCopy();
const projectsCopy = getProjectsCopy();
const demosCopy = getDemosCopy();
const writingCopy = getWritingCopy();
const resumeCopy = getResumeCopy();
const contactCopy = getContactCopy();

// Every folder a scenario creates: some scenarios render more than one version.
let directories: string[] = [];

/**
 * Writes the content to a temporary folder and makes it the working directory
 * the loaders see. They read that when they are first imported, so the modules
 * are reset and each scenario imports its route afterwards.
 */
function startScenario(content: TestContent) {
  const directory = mkdtempSync(path.join(tmpdir(), "portfolio-scenario-"));
  directories.push(directory);
  writeContent(directory, content);
  vi.resetModules();
  vi.spyOn(process, "cwd").mockReturnValue(directory);
}

afterEach(() => {
  vi.restoreAllMocks();
  for (const directory of directories) rmSync(directory, { recursive: true, force: true });
  directories = [];
});

async function renderOverview(content: TestContent) {
  startScenario(content);
  const { default: OverviewPage } = await import("./page");
  return render(<OverviewPage />);
}

/** Renders a generated page (/demos/<slug>, /writing/<slug>, /projects/<slug>). */
async function renderDetail(
  content: TestContent,
  slug: string,
  importRoute: () => Promise<{
    default: (props: { params: Promise<{ slug: string }> }) => Promise<ReactElement>;
  }>,
) {
  startScenario(content);
  const { default: DetailPage } = await importRoute();
  return render(await DetailPage({ params: Promise.resolve({ slug }) }));
}

/** The roles listed in one section, in order. */
function getRoles(sectionTitle: string) {
  return within(screen.getByRole("region", { name: sectionTitle }))
    .getAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent);
}

describe("overview positions", () => {
  it("shows only the selected positions, while the résumé shows the full history", async () => {
    const content = createCompletedContent();
    expect(content.experience.positions).toHaveLength(4);

    const { unmount } = await renderOverview(content);
    expect(getRoles(overviewCopy.experience.title)).toEqual(["Staff Engineer", "Senior Engineer"]);
    unmount();

    const { default: ResumePage } = await import("./resume/page");
    render(<ResumePage />);
    expect(getRoles(resumeCopy.experienceTitle)).toEqual([
      "Staff Engineer",
      "Senior Engineer",
      "Platform Engineer",
      "Associate Developer",
    ]);
  });

  it("follows the order of the selection", async () => {
    const content = createCompletedContent();
    content.experience.overview = ["engineer-role", "staff-role"];

    await renderOverview(content);

    expect(getRoles(overviewCopy.experience.title)).toEqual([
      "Platform Engineer",
      "Staff Engineer",
    ]);
  });
});

/** The overview keeps a link to the full case study catalog (More Projects was removed in V2). */
function expectCatalogLink() {
  const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
  expect(hrefs).toContain(PRIMARY_NAVIGATION_ROUTES.projects);
}

describe("overview projects", () => {
  it("shows the featured and selected projects, while the catalog shows every project", async () => {
    const { unmount } = await renderOverview(createCompletedContent());
    expect(screen.getByRole("region", { name: "Signal Kit" })).toBeDefined();
    const cards = screen.getAllByRole("article");
    expect(cards.map((card) => within(card).getByRole("heading").textContent)).toEqual([
      "Signal Kit Studio",
      "Queue Lens",
    ]);
    expectCatalogLink();
    unmount();

    const { default: ProjectsPage } = await import("./projects/page");
    render(<ProjectsPage />);
    for (const name of [
      "Signal Kit",
      "Signal Kit Studio",
      "Queue Lens",
      "Schema Notes",
      "Build Atlas",
    ]) {
      expect(screen.getByRole("heading", { name }), name).toBeDefined();
    }
  });

  it.each([
    ["one", ["queue-lens"]],
    ["no", []],
  ])("shows no empty card with %s supporting project", async (_count, overview) => {
    const content = createCompletedContent();
    content.projects.overview = overview;

    await renderOverview(content);

    expect(screen.queryAllByRole("article")).toHaveLength(overview.length);
    expect(screen.getByRole("region", { name: "Signal Kit" })).toBeDefined();
    expect(screen.getByRole("region", { name: overviewCopy.philosophy.title })).toBeDefined();
    expectCatalogLink();
  });

  it("renders the focused launch: one project, position and metric", async () => {
    await renderOverview(createFocusedLaunchContent());

    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(getRoles(overviewCopy.experience.title)).toEqual(["Staff Engineer"]);
    const metrics = screen.getByRole("region", { name: overviewCopy.metrics.label });
    expect(within(metrics).getAllByRole("listitem")).toHaveLength(1);
  });
});

describe("overview skills and logos", () => {
  it("shows each configured logo as a local, decorative image beside its name", async () => {
    await renderOverview(createCompletedContent());

    const region = screen.getByRole("region", { name: overviewCopy.techStack.title });
    const items = within(region).getAllByRole("listitem");
    for (const [skill, logo] of SYNTHETIC_LOGOS) {
      const item = items.find((candidate) => candidate.textContent === skill);
      const image = item?.querySelector("img");
      expect(image?.getAttribute("src"), skill).toBe(`/images/technologies/${logo}.svg`);
      // Decorative: the name beside it is announced once, not twice.
      expect(image?.getAttribute("alt"), skill).toBe("");
    }
    // A skill with neither a logo nor an icon keeps the text-only presentation:
    // no image and no stand-in marker, only an empty slot that keeps names aligned.
    const playwright = items.find((candidate) => candidate.textContent === "Playwright");
    expect(playwright?.querySelector("img")).toBeNull();
    expect(playwright?.querySelector("[data-visual]")).toBeNull();
    // Every logo and icon is a local file: nothing is requested from another site.
    for (const image of region.querySelectorAll("img")) {
      expect(image.getAttribute("src")).toMatch(
        /^\/images\/technologies\/(?:icons\/)?[a-z0-9-]+\.svg$/,
      );
    }
  });

  it("shows a neutral icon, from the icons folder, for a skill configured with one", async () => {
    await renderOverview(createCompletedContent());

    const region = screen.getByRole("region", { name: overviewCopy.techStack.title });
    const items = within(region).getAllByRole("listitem");
    for (const [skill, icon] of SYNTHETIC_ICONS) {
      const item = items.find((candidate) => candidate.textContent === skill);
      const image = item?.querySelector("img");
      expect(image?.getAttribute("src"), skill).toBe(`/images/technologies/icons/${icon}.svg`);
      expect(image?.getAttribute("alt"), skill).toBe("");
      expect(item?.querySelector("[data-visual]")?.getAttribute("data-visual")).toBe("icon");
    }
  });

  it("links a logo to its project home page where the owner requires it", async () => {
    await renderOverview(createCompletedContent());

    const region = screen.getByRole("region", { name: overviewCopy.techStack.title });
    // Named after the skill, so the link says where it goes; the logo stays decorative.
    const link = within(region).getByRole("link", { name: SYNTHETIC_LINKED_LOGO.skill });
    expect(link.getAttribute("href")).toBe(SYNTHETIC_LINKED_LOGO.link);
    expect(link.querySelector("img")?.getAttribute("alt")).toBe("");
    // Only that logo is a link: the other logos are plain images.
    const logoLinks = within(region)
      .getAllByRole("link")
      .filter((candidate) => candidate.querySelector("img") !== null);
    expect(logoLinks).toHaveLength(1);
  });

  it("shows the required trademark symbol beside a logo without changing the name", async () => {
    await renderOverview(createCompletedContent());

    const region = screen.getByRole("region", { name: overviewCopy.techStack.title });
    const item = within(region)
      .getAllByRole("listitem")
      .find((candidate) => candidate.textContent === SYNTHETIC_SYMBOL_LOGO.skill);
    // The symbol is drawn from data-symbol and hidden from screen readers, so the
    // item's text (and what is announced) is still the skill name alone.
    const symbol = item?.querySelector("[data-symbol]");
    expect(symbol?.getAttribute("data-symbol")).toBe(SYNTHETIC_SYMBOL_LOGO.symbol);
    expect(symbol?.getAttribute("aria-hidden")).toBe("true");
  });

  it("shows skills as text only when no logos or icons are configured", async () => {
    const content = createCompletedContent();
    delete content.skills.logos;
    delete content.skills.icons;

    await renderOverview(content);

    const region = screen.getByRole("region", { name: overviewCopy.techStack.title });
    expect(region.querySelectorAll("img")).toHaveLength(0);
    expect(within(region).getByText("TypeScript")).toBeDefined();
  });

  it("keeps a long skill name whole in the accessible text", async () => {
    const content = createCompletedContent();
    const longName = "Distributed systems observability and incident response tooling";
    content.skills.groups[0]?.skills.push(longName);
    content.skills.overview.push(longName);

    await renderOverview(content);

    const region = screen.getByRole("region", { name: overviewCopy.techStack.title });
    expect(within(region).getByText(longName)).toBeDefined();
  });
});

describe("overview headline highlight", () => {
  it("colors the configured words while the heading keeps the whole sentence", async () => {
    await renderOverview(createCompletedContent());

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.textContent).toBe("I turn engineering experience into dependable tools.");
    expect(heading.querySelector("span")?.textContent).toBe("dependable");
  });

  it("renders the headline as plain text without a highlight", async () => {
    const content = createCompletedContent();
    delete content.profile.headlineHighlight;

    await renderOverview(content);

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.querySelector("span")).toBeNull();
    expect(heading.textContent).toBe("I turn engineering experience into dependable tools.");
  });
});

describe("overview details", () => {
  it("shows the photograph when one is configured", async () => {
    await renderOverview(createCompletedContent());

    expect(
      screen.getByRole("img", { name: "Synthetic test portrait" }).getAttribute("src"),
    ).toContain("/images/synthetic-portrait.svg");
    expect(screen.queryByText(overviewCopy.profile.portraitPlaceholderLabel)).toBeNull();
  });

  it("shows placeholder content concisely and never as a raw marker or a made-up number", async () => {
    const content = createCompletedContent();
    content.profile.headline = "[PLACEHOLDER: Your headline]";
    // A placeholder headline has nothing to highlight yet.
    delete content.profile.headlineHighlight;
    content.profile.portrait.src = "[PLACEHOLDER: /images/portrait.jpg]";
    // One metric of each status. A value that was typed in early stays hidden.
    content.metrics.metrics = [
      { id: "a", icon: "tests", value: "999", label: "Unresolved", claimStatus: "placeholder" },
      { id: "b", icon: "scale", value: "120", label: "Reported", claimStatus: "reported" },
      {
        id: "c",
        icon: "speed",
        value: "45 ms",
        label: "Verified",
        claimStatus: "verified",
        evidenceNote: PRIVATE_EVIDENCE_NOTE,
      },
    ];

    const { container } = await renderOverview(content);

    expect(container.textContent).not.toMatch(/\[\s*PLACEHOLDER/i);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Your headline");
    expect(screen.getByText(overviewCopy.profile.portraitPlaceholderLabel)).toBeDefined();
    const metrics = within(screen.getByRole("region", { name: overviewCopy.metrics.label }));
    expect(metrics.getAllByText(evidence.placeholderValue)).toHaveLength(1);
    expect(metrics.queryByText("999")).toBeNull();
    expect(metrics.getByText("120")).toBeDefined();
    expect(metrics.getByText("45 ms")).toBeDefined();
    expect(metrics.getAllByText(evidence.verifiedLabel)).toHaveLength(1);
  });

  it("shows the featured project's illustration only when it has one", async () => {
    const content = createCompletedContent();
    const { unmount } = await renderOverview(content);
    expect(screen.queryByRole("figure")).toBeNull();
    unmount();

    const [featured] = content.projects.projects;
    if (!featured) throw new Error("The fixture has no project");
    featured.illustration = {
      windowTitle: "Example",
      inputLabel: "Input",
      input: [{ key: "TOKEN", value: "example" }],
      outputSummary: "1 value redacted",
      output: [{ key: "TOKEN", value: "[REDACTED]" }],
      caption: "Synthetic illustration.",
    };
    await renderOverview(content);
    expect(
      within(screen.getByRole("region", { name: "Signal Kit" })).getByRole("figure"),
    ).toBeDefined();
  });

  it("links to the featured project's demonstration only when it has one", async () => {
    const content = createCompletedContent();
    const { unmount } = await renderOverview(content);
    expect(
      screen
        .getByRole("link", { name: projectsCopy.demoActionLabels.available })
        .getAttribute("href"),
    ).toBe("/demos/signal-kit-recording");
    unmount();

    content.demos.demos = content.demos.demos.filter((demo) => demo.project !== "signal-kit");
    await renderOverview(content);
    expect(
      screen.queryByRole("link", { name: projectsCopy.demoActionLabels.available }),
    ).toBeNull();
    expect(screen.queryByRole("link", { name: projectsCopy.demoActionLabels.planned })).toBeNull();
  });
});

// REVAMP_02.2: the featured project's feature previews, for zero, one and several
// confirmed previews, with and without screenshots and recordings.
describe("featured project previews", () => {
  type ShowcaseInput = NonNullable<TestContent["projects"]["projects"][number]["showcase"]>;

  const SCREENSHOT = "/images/projects/signal-kit/workspace.png";

  function withShowcase(showcase: ShowcaseInput) {
    const content = createCompletedContent();
    const [featured] = content.projects.projects;
    if (!featured) throw new Error("The fixture has no project");
    featured.showcase = showcase;
    return content;
  }

  function featuredRegion() {
    return within(screen.getByRole("region", { name: "Signal Kit" }));
  }

  const confirmed = (id: string, label: string) => ({
    id,
    label,
    description: `Synthetic ${label} preview.`,
    availability: "confirmed" as const,
  });

  it("offers one tab per confirmed preview, in content order, and never an unconfirmed one", async () => {
    await renderOverview(
      withShowcase([
        confirmed("workspace", "Workspace"),
        { ...confirmed("planned", "Planned"), availability: "unconfirmed" },
        confirmed("export", "Export"),
      ]),
    );

    const tabList = featuredRegion().getByRole("tablist", { name: projectsCopy.showcase.label });
    expect(
      within(tabList)
        .getAllByRole("tab")
        .map((tab) => tab.textContent),
    ).toEqual(["Workspace", "Export"]);
    expect(screen.queryByText("Synthetic Planned preview.")).toBeNull();
    expect(featuredRegion().getAllByText(projectsCopy.showcase.mediaPlaceholder)).toHaveLength(2);
  });

  it("shows a single confirmed preview without tabs", async () => {
    await renderOverview(withShowcase([confirmed("workspace", "Workspace")]));

    expect(featuredRegion().queryByRole("tablist")).toBeNull();
    expect(featuredRegion().getByRole("figure").textContent).toContain(
      "Synthetic Workspace preview.",
    );
  });

  it("falls back to the illustration, or nothing, when no preview is confirmed", async () => {
    const content = withShowcase([
      { ...confirmed("workspace", "Workspace"), availability: "unconfirmed" },
    ]);
    const { unmount } = await renderOverview(content);
    expect(featuredRegion().queryByRole("tablist")).toBeNull();
    expect(featuredRegion().queryByRole("figure")).toBeNull();
    unmount();

    const [featured] = content.projects.projects;
    if (!featured) throw new Error("The fixture has no project");
    featured.illustration = {
      windowTitle: "Example",
      inputLabel: "Input",
      input: [{ key: "TOKEN", value: "example" }],
      outputSummary: "1 value redacted",
      output: [{ key: "TOKEN", value: "[REDACTED]" }],
      caption: "Synthetic illustration.",
    };
    await renderOverview(content);
    expect(featuredRegion().getByRole("figure", { name: "Synthetic illustration." })).toBeDefined();
  });

  it("shows a configured screenshot from public/ with its alternative text", async () => {
    const content = withShowcase([
      {
        ...confirmed("workspace", "Workspace"),
        image: { src: SCREENSHOT, alt: "The synthetic workspace window" },
      },
      confirmed("export", "Export"),
    ]);
    content.files[`public${SCREENSHOT}`] = "synthetic image bytes";

    await renderOverview(content);

    const image = featuredRegion().getByRole("img", { name: "The synthetic workspace window" });
    expect(image.getAttribute("src")).toBe(SCREENSHOT);
    // The other preview, without a screenshot, keeps its placeholder.
    expect(featuredRegion().getAllByText(projectsCopy.showcase.mediaPlaceholder)).toHaveLength(1);
  });

  it("fails instead of publishing a broken screenshot", async () => {
    const content = withShowcase([
      { ...confirmed("workspace", "Workspace"), image: { src: SCREENSHOT, alt: "Missing" } },
    ]);

    await expect(renderOverview(content)).rejects.toThrow(
      `"signal-kit" showcase "workspace" refers to "${SCREENSHOT}", which is not in public/`,
    );
  });

  it("links a preview to its recording once that recording is available", async () => {
    const content = withShowcase([
      { ...confirmed("workspace", "Workspace"), demo: "signal-kit-recording" },
      confirmed("export", "Export"),
    ]);
    const { unmount } = await renderOverview(content);
    const recordingLinks = featuredRegion()
      .getAllByRole("tabpanel", { hidden: true })
      .flatMap((panel) =>
        within(panel).queryAllByRole("link", { name: projectsCopy.showcase.recordingLabel }),
      );
    expect(recordingLinks.map((link) => link.getAttribute("href"))).toEqual([
      "/demos/signal-kit-recording",
    ]);
    unmount();

    // The focused launch's recording is still planned: the preview shows no link yet.
    const focused = createFocusedLaunchContent();
    const [featured] = focused.projects.projects;
    if (!featured) throw new Error("The fixture has no project");
    featured.showcase = [
      { ...confirmed("workspace", "Workspace"), demo: "signal-kit-recording" },
      confirmed("export", "Export"),
    ];
    await renderOverview(focused);
    for (const panel of featuredRegion().getAllByRole("tabpanel", { hidden: true })) {
      expect(within(panel).queryAllByRole("link")).toEqual([]);
    }
  });

  it("uses the same previews on the case studies catalog", async () => {
    startScenario(
      withShowcase([confirmed("workspace", "Workspace"), confirmed("export", "Export")]),
    );
    const { default: ProjectsPage } = await import("./projects/page");
    render(<ProjectsPage />);

    expect(
      within(screen.getByRole("tablist", { name: projectsCopy.showcase.label }))
        .getAllByRole("tab")
        .map((tab) => tab.textContent),
    ).toEqual(["Workspace", "Export"]);
  });
});

describe("private evidence", () => {
  it("never reaches the overview or the case study, but the claim stays verified", async () => {
    const content = createCompletedContent();
    const overview = await renderOverview(content);
    expect(overview.container.innerHTML).not.toContain(PRIVATE_EVIDENCE_NOTE);
    expect(screen.getAllByText(evidence.verifiedLabel).length).toBeGreaterThan(0);
    overview.unmount();

    const caseStudy = await renderDetail(
      content,
      "signal-kit",
      () => import("./projects/[slug]/page"),
    );
    expect(caseStudy.container.innerHTML).not.toContain(PRIVATE_EVIDENCE_NOTE);
    expect(screen.getAllByText(evidence.verifiedLabel).length).toBeGreaterThan(0);
  });
});

// REVAMP_03: the case study's media and rail (V2).
describe("case study media and rail", () => {
  const renderCaseStudy = (content: TestContent) =>
    renderDetail(content, "signal-kit", () => import("./projects/[slug]/page"));

  function featured(content: TestContent) {
    const [project] = content.projects.projects;
    if (!project) throw new Error("The fixture has no project");
    return project;
  }

  const preview = (id: string, availability: "confirmed" | "unconfirmed") => ({
    id,
    label: id,
    description: `Synthetic ${id} preview.`,
    availability,
  });

  it("shows the confirmed feature previews as its media, never an unconfirmed one", async () => {
    const content = createCompletedContent();
    featured(content).showcase = [
      preview("workspace", "confirmed"),
      preview("planned", "unconfirmed"),
      preview("export", "confirmed"),
    ];
    await renderCaseStudy(content);

    const tabs = within(screen.getByRole("tablist", { name: projectsCopy.showcase.label }));
    expect(tabs.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["workspace", "export"]);
    expect(screen.queryByText("Synthetic planned preview.")).toBeNull();
  });

  it("falls back to the illustration, then to an honest placeholder", async () => {
    const content = createCompletedContent();
    featured(content).illustration = {
      windowTitle: "Example",
      inputLabel: "Input",
      input: [{ key: "TOKEN", value: "example" }],
      outputSummary: "1 value redacted",
      output: [{ key: "TOKEN", value: "[REDACTED]" }],
      caption: "Synthetic illustration.",
    };
    const { unmount } = await renderCaseStudy(content);
    expect(screen.getByRole("figure", { name: "Synthetic illustration." })).toBeDefined();
    unmount();

    delete featured(content).illustration;
    await renderCaseStudy(content);
    expect(screen.getByText(projectsCopy.caseStudy.mediaPlaceholder)).toBeDefined();
    expect(screen.queryByRole("tablist")).toBeNull();
  });

  it("puts the project's details, labelled from copy, in the rail with the technologies", async () => {
    const content = createCompletedContent();
    await renderCaseStudy(content);

    const details = within(
      screen.getByRole("region", { name: projectsCopy.caseStudy.detailsTitle }),
    );
    for (const technology of featured(content).technologies) {
      expect(details.getByText(technology)).toBeDefined();
    }
    expect(screen.getByText(projectsCopy.caseStudy.eyebrow)).toBeDefined();
  });
});

describe("résumé page", () => {
  async function renderResume(content: TestContent) {
    startScenario(content);
    const { default: ResumePage } = await import("./resume/page");
    return render(<ResumePage />);
  }

  it("offers the configured PDF as a download and hides empty qualification sections", async () => {
    await renderResume(createCompletedContent());

    const download = screen.getByRole("link", { name: resumeCopy.download.label });
    expect(download.getAttribute("href")).toBe("/resume/synthetic-resume.pdf");
    expect(download.hasAttribute("download")).toBe(true);
    expect(screen.queryByRole("region", { name: resumeCopy.educationTitle })).toBeNull();
    expect(screen.queryByRole("region", { name: resumeCopy.certificationsTitle })).toBeNull();
  });

  /** The tab names and the selected tab of one card's category list. */
  function readCategories(regionName: string) {
    const region = screen.getByRole("region", { name: regionName });
    const tabs = within(region).getAllByRole("tab");
    return {
      region,
      labels: tabs.map((tab) => tab.textContent),
      selected: tabs.find((tab) => tab.getAttribute("aria-selected") === "true")?.textContent,
    };
  }

  it("starts Technical skills on Core stack, which repeats skills from their own groups", async () => {
    await renderResume(createCompletedContent());

    const skills = readCategories(resumeCopy.skillsTitle);
    expect(skills.labels).toEqual(["Core stack", "Languages", "Web", "Platform", "Quality"]);
    expect(skills.selected).toBe("Core stack");
    const coreStack = within(skills.region).getByRole("list", { name: "Core stack" });
    expect(
      within(coreStack)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["TypeScript", "React"]);
    // A referenced skill shows the same logo as in its own group.
    const languages = within(skills.region).getByRole("list", { name: "Languages", hidden: true });
    const logoIn = (list: HTMLElement) =>
      [...list.querySelectorAll("li")]
        .find((item) => item.textContent === "TypeScript")
        ?.querySelector("img")
        ?.getAttribute("src");
    expect(logoIn(coreStack)).toBe("/images/technologies/typescript.svg");
    expect(logoIn(languages)).toBe(logoIn(coreStack));
  });

  /** The topic buttons of the Engineering practices card, and the shown rows' region. */
  function readTopics() {
    const card = screen.getByRole("region", { name: resumeCopy.practicesTitle });
    const buttons = within(
      within(card).getByRole("group", { name: resumeCopy.practicesCategoriesLabel }),
    ).getAllByRole("button");
    return {
      card,
      labels: buttons.map((button) => button.textContent),
      pressed: buttons
        .filter((button) => button.getAttribute("aria-pressed") === "true")
        .map((button) => button.textContent),
    };
  }

  /** The visible titles, summaries and terms of the shown topic's rows. */
  function readShownRows(card: HTMLElement) {
    const rows = within(card).getByRole("region", { name: /.+/ });
    const shown = [...rows.querySelectorAll(":scope > ul")].filter(
      (list) => list.getAttribute("aria-hidden") !== "true",
    );
    expect(shown).toHaveLength(1);
    return [...(shown[0]?.querySelectorAll(":scope > li") ?? [])].map((row) => ({
      title: row.querySelector("h3")?.textContent,
      summary: row.querySelector("p")?.textContent,
      terms: [...row.querySelectorAll("ul li")].map((term) => term.textContent),
    }));
  }

  it("starts Engineering practices on the configured topic, one button per topic", async () => {
    await renderResume(createCompletedContent());

    const topics = readTopics();
    expect(topics.labels).toEqual(["Highlights", "Craft", "Delivery"]);
    expect(topics.pressed).toEqual(["Delivery"]);
    expect(within(topics.card).getByRole("region", { name: "Delivery" })).toBeDefined();
  });

  it("combines a topic's records into rows without losing a title, description or tag", async () => {
    const content = createCompletedContent();
    content.engineeringPractices.defaultTopic = "craft";
    await renderResume(content);

    const { card } = readTopics();
    // The button's accessible name is the full name, which contains its label.
    expect(within(card).getByRole("button", { name: "Synthetic craft" }).textContent).toBe("Craft");
    expect(readShownRows(card)).toEqual([
      {
        title: "Synthetic testing",
        summary: "Synthetic description for tests: not anyone's experience.",
        terms: ["Synthetic tag one", "Synthetic tag two", "Synthetic review"],
      },
      { title: "Synthetic pairing", summary: undefined, terms: ["Synthetic tag three"] },
      { title: "Synthetic mentoring", summary: undefined, terms: [] },
    ]);
  });

  it("shows a curated topic's own titles with passages of the records, and no terms", async () => {
    const content = createCompletedContent();
    content.engineeringPractices.defaultTopic = "highlights";
    await renderResume(content);

    expect(readShownRows(readTopics().card)).toEqual([
      { title: "Synthetic highlight", summary: "Synthetic description for tests", terms: [] },
      {
        title: "Second synthetic highlight",
        summary: "Another synthetic description for tests.",
        terms: [],
      },
      {
        title: "Third synthetic highlight",
        summary: "A third synthetic description, longer than the others so that it wraps.",
        terms: [],
      },
    ]);
  });

  it("keeps the other topics laid out but hidden, inert and out of the accessibility tree", async () => {
    await renderResume(createCompletedContent());

    const { card } = readTopics();
    const lists = [...card.querySelectorAll("section[aria-label] > ul")];
    expect(lists).toHaveLength(3);
    const hidden = lists.filter((list) => list.getAttribute("aria-hidden") === "true");
    expect(hidden).toHaveLength(2);
    for (const list of hidden) expect(list.hasAttribute("inert")).toBe(true);
    // Only the shown topic's headings are reachable. (jsdom applies no stylesheet,
    // so the print-only catalog is left out by looking inside the topics region.)
    expect(
      within(within(card).getByRole("region", { name: "Delivery" }))
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(["Synthetic release", "Synthetic monitoring", "Synthetic rollback"]);
  });

  it("prints every practice record once, under its category, never the topics", async () => {
    const content = createCompletedContent();
    await renderResume(content);

    const { card } = readTopics();
    // The print-only catalog is not displayed on screen, so it is queried as hidden.
    const printedLists = within(card)
      .getAllByRole("list", { hidden: true })
      .filter((list) =>
        ["Craft", "Delivery", "Planned"].includes(list.getAttribute("aria-label") ?? ""),
      );
    expect(printedLists.map((list) => list.getAttribute("aria-label"))).toEqual([
      "Craft",
      "Delivery",
    ]);
    const printedTitles = printedLists.flatMap((list) =>
      [...list.querySelectorAll(":scope > li > h3")].map((title) => title.textContent),
    );
    expect(printedTitles).toEqual(
      content.engineeringPractices.categories.flatMap((category) =>
        category.practices.map((practice) => practice.title),
      ),
    );
    expect(printedTitles).not.toContain("Synthetic highlight");
  });

  it("orders the sections experience first, then skills, practices and credits", async () => {
    const content = createCompletedContent();
    content.qualifications.education = [
      { id: "degree", qualification: "Synthetic Degree", institution: "Example University" },
    ];
    const { container } = await renderResume(content);

    const headings = [...container.querySelectorAll("h2")].map((heading) => heading.textContent);
    expect(headings).toEqual([
      resumeCopy.experienceTitle,
      resumeCopy.educationTitle,
      resumeCopy.projectsTitle,
      resumeCopy.skillsTitle,
      resumeCopy.practicesTitle,
      resumeCopy.logoCreditsTitle,
    ]);
  });

  it("summarises the logo credits and keeps every notice in a disclosure", async () => {
    const content = createCompletedContent();
    await renderResume(content);

    const credits = screen.getByRole("region", { name: resumeCopy.logoCreditsTitle });
    expect(credits.id).toBe(LOGO_CREDITS_ID);
    expect(within(credits).getByText(resumeCopy.logoCreditsSummary)).toBeDefined();
    const details = credits.querySelector("details");
    expect(details?.querySelector("summary")?.textContent).toBe(resumeCopy.logoCreditsShowAll);
    expect([...(details?.querySelectorAll("li") ?? [])].map((item) => item.textContent)).toEqual(
      content.skills.logoCredits,
    );
  });

  it("offers no download, and no note about one, without a PDF", async () => {
    const content = createCompletedContent();
    delete content.profile.resumeFile;
    content.qualifications.education = [
      { id: "degree", qualification: "Synthetic Degree", institution: "Example University" },
    ];

    const { container } = await renderResume(content);

    // REVAMP_07.1: the résumé leaves the unavailable note to the contact page.
    expect(screen.queryByText(resumeCopy.download.unavailable)).toBeNull();
    expect(container.querySelector("a[download]")).toBeNull();
    expect(screen.getByRole("link", { name: resumeCopy.contactAction.label })).toBeDefined();
    expect(
      within(screen.getByRole("region", { name: resumeCopy.educationTitle })).getByText(
        "Synthetic Degree",
      ),
    ).toBeDefined();
  });
});

describe("contact page", () => {
  it("links real destinations, and marks a placeholder one unavailable", async () => {
    const content = createCompletedContent();
    content.socials.links.push({
      id: "linkedin",
      label: "LinkedIn",
      href: "[PLACEHOLDER: LinkedIn profile URL]",
    });
    startScenario(content);
    const { default: ContactPage } = await import("./contact/page");
    render(<ContactPage />);

    const methods = within(screen.getByRole("region", { name: contactCopy.methodsTitle }));
    expect(methods.getAllByRole("listitem")).toHaveLength(3);
    expect(methods.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "https://github.com/example",
      "mailto:alex@example.com",
    ]);
    expect(methods.getByText(contactCopy.unavailableMethod)).toBeDefined();
  });
});

describe("demonstration page", () => {
  const importRoute = () => import("./demos/[slug]/page");

  it("plays an available recording, with its captions, before its details and walkthrough", async () => {
    const { container } = await renderDetail(
      createCompletedContent(),
      "signal-kit-recording",
      importRoute,
    );

    const video = container.querySelector("video");
    const details = container.querySelector("dl");
    if (!video || !details) throw new Error("The recording or its details are missing");
    expect(video.hasAttribute("controls")).toBe(true);
    expect(video.hasAttribute("autoplay")).toBe(false);
    // Every source, in content order (MP4 first).
    expect(
      [...video.querySelectorAll("source")].map((source) => [
        source.getAttribute("src"),
        source.getAttribute("type"),
      ]),
    ).toEqual([
      ["/videos/synthetic-recording.mp4", "video/mp4"],
      ["/videos/synthetic-recording.webm", "video/webm"],
    ]);
    expect(video.querySelector('track[kind="captions"]')?.getAttribute("src")).toBe(
      "/videos/synthetic-recording.vtt",
    );
    expect(screen.getByText(demosCopy.availabilityLabels.available)).toBeDefined();
    expect(screen.getByText("0:04")).toBeDefined();
    expect(screen.queryByText(demosCopy.media.unavailable)).toBeNull();
    // With a walkthrough, the media comes first and the details follow beside it.
    expect(video.compareDocumentPosition(details)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByRole("region", { name: demosCopy.detail.walkthroughTitle })).toBeDefined();
  });

  it("shows no player for a planned recording, and one column without a walkthrough", async () => {
    const { container } = await renderDetail(
      createCompletedContent(),
      "queue-lens-recording",
      importRoute,
    );

    const details = container.querySelector("dl");
    if (!details) throw new Error("The details are missing");
    const message = screen.getByText(demosCopy.media.unavailable);
    expect(screen.getByText(demosCopy.availabilityLabels.planned)).toBeDefined();
    expect(container.querySelector("video, audio, button")).toBeNull();
    expect(details.compareDocumentPosition(message)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.queryByRole("region", { name: demosCopy.detail.walkthroughTitle })).toBeNull();
  });
});

describe("article page", () => {
  const importRoute = () => import("./writing/[slug]/page");

  it("shows a published article with its date and a focusable code block", async () => {
    await renderDetail(createCompletedContent(), "synthetic-investigation", importRoute);

    expect(screen.getByText("2026-01-20")).toBeDefined();
    expect(screen.queryByText(writingCopy.statusLabels.draft, { exact: true })).toBeNull();
    const codeBlock = screen.getByRole("region", { name: longForm.codeBlockLabel });
    expect(codeBlock.tabIndex).toBe(0);
    expect(codeBlock.textContent).toContain("(0, 4)");
  });

  it("labels a draft and says its findings are not confirmed", async () => {
    const content = createCompletedContent();
    const [article] = content.articles.articles;
    if (!article) throw new Error("The fixture has no article");
    article.status = "draft";
    delete article.publishedOn;

    await renderDetail(content, "synthetic-investigation", importRoute);

    expect(screen.getByText(writingCopy.statusLabels.draft, { exact: true })).toBeDefined();
    expect(screen.getByText(writingCopy.article.draftNotice)).toBeDefined();
  });
});

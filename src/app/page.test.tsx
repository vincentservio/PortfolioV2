import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  getDemoForProject,
  getMetrics,
  getOverviewCopy,
  getOverviewPositions,
  getOverviewProjects,
  getPortrait,
  getProfile,
  getProjects,
  getProjectsCopy,
  getOverviewSkills,
  getShowcasePreviews,
  getTechnologies,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getProjectPath, PRIMARY_NAVIGATION_ROUTES } from "@/lib/content/schemas";

import OverviewPage from "./page";

// A smoke test: renders the real route with the actual content, and compares it
// with that content. It must pass for any valid content, finished or not. The
// controlled scenarios (a missing portrait, unresolved metrics, a long
// employment history) are in contentScenarios.test.tsx.
describe("OverviewPage", () => {
  const copy = getOverviewCopy();
  // The page shows placeholder markers as their short descriptions.
  const profile = formatContentForDisplay(getProfile());

  it("introduces the owner with the headline as the page's only h1", () => {
    const { container } = render(<OverviewPage />);

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]?.textContent).toBe(profile.headline);
    expect(screen.getByText(profile.availability.label)).toBeDefined();
    // Compared as text content, so an introduction with line breaks in YAML also matches.
    expect(container.textContent).toContain(profile.introduction);
    const { src } = getPortrait();
    expect(screen.queryByText(copy.profile.portraitPlaceholderLabel) === null).toBe(src !== null);
    expect(
      screen.getByRole("link", { name: copy.profile.primaryAction.label }).getAttribute("href"),
    ).toBe(copy.profile.primaryAction.href);
    expect(
      screen.getByRole("link", { name: copy.profile.secondaryAction.label }).getAttribute("href"),
    ).toBe(copy.profile.secondaryAction.href);
  });

  it("names every overview section for landmark navigation", () => {
    render(<OverviewPage />);

    const { featuredProject } = getProjects();
    for (const regionName of [
      profile.headline,
      copy.metrics.label,
      copy.techStack.title,
      copy.experience.title,
      featuredProject.name,
      copy.philosophy.title,
    ]) {
      expect(screen.getByRole("region", { name: regionName }), regionName).toBeDefined();
    }
  });

  it("shows every metric, and the selected technologies and positions", () => {
    render(<OverviewPage />);

    const metricsRegion = screen.getByRole("region", { name: copy.metrics.label });
    expect(within(metricsRegion).getAllByRole("listitem")).toHaveLength(getMetrics().length);

    const techStackRegion = screen.getByRole("region", { name: copy.techStack.title });
    for (const technology of formatContentForDisplay(getTechnologies())) {
      expect(within(techStackRegion).getByText(technology)).toBeDefined();
    }

    const experienceRegion = screen.getByRole("region", { name: copy.experience.title });
    const roles = within(experienceRegion).getAllByRole("heading", { level: 3 });
    expect(roles.map((role) => role.textContent)).toEqual(
      formatContentForDisplay(getOverviewPositions()).map((position) => position.role),
    );
  });

  it("features one project and shows the selected supporting projects as linked cards", () => {
    const { featuredProject } = formatContentForDisplay(getProjects());
    const supportingProjects = formatContentForDisplay(getOverviewProjects());

    render(<OverviewPage />);

    const featuredRegion = screen.getByRole("region", { name: featuredProject.name });
    expect(featuredRegion.textContent).toContain(featuredProject.summary);
    // One figure per confirmed feature preview; with none, the illustration if any.
    const previews = getShowcasePreviews(featuredProject);
    const illustrationFigures = featuredProject.illustration ? 1 : 0;
    expect(within(featuredRegion).queryAllByRole("figure", { hidden: true })).toHaveLength(
      previews.length > 0 ? previews.length : illustrationFigures,
    );
    expect(
      within(featuredRegion)
        .queryAllByRole("tab")
        .map((tab) => tab.textContent),
    ).toEqual(previews.length > 1 ? previews.map((preview) => preview.label) : []);
    const demo = getDemoForProject(featuredProject.slug);
    const demoLabels = Object.values(getProjectsCopy().demoActionLabels);
    expect(
      within(featuredRegion)
        .getAllByRole("link")
        .filter((link) => demoLabels.includes(link.textContent ?? "")),
    ).toHaveLength(demo ? 1 : 0);

    expect(screen.queryAllByRole("article")).toHaveLength(supportingProjects.length);
    for (const project of supportingProjects) {
      expect(screen.getByRole("link", { name: project.name }).getAttribute("href")).toBe(
        getProjectPath(project.slug),
      );
    }
  });

  it("keeps the full case study catalog one link away", () => {
    render(<OverviewPage />);

    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs).toContain(PRIMARY_NAVIGATION_ROUTES.projects);
  });

  it("shows a decorative logo beside exactly the skills that have one", () => {
    render(<OverviewPage />);

    const region = screen.getByRole("region", { name: copy.techStack.title });
    const logos = [...region.querySelectorAll("img")];
    const skillsWithLogos = getOverviewSkills().filter((skill) => skill.logoSrc !== null);
    expect(logos).toHaveLength(skillsWithLogos.length);
    for (const logo of logos) expect(logo.getAttribute("alt")).toBe("");
  });

  it("never shows a raw placeholder marker", () => {
    const { container } = render(<OverviewPage />);

    expect(container.textContent).not.toMatch(/\[\s*PLACEHOLDER/i);
  });
});

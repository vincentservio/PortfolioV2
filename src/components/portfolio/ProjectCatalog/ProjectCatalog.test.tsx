import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProjectCatalog, type CatalogEntry } from "./ProjectCatalog";

const CATEGORIES = [
  { id: "security", label: "Security" },
  { id: "testing", label: "Testing" },
  { id: "ai", label: "AI" },
];

const FEATURED: CatalogEntry = {
  slug: "sanitizer",
  categoryIds: ["security"],
  card: <h2>Sanitizer</h2>,
};

const ENTRIES: CatalogEntry[] = [
  { slug: "response-lab", categoryIds: ["testing"], card: <h3>ResponseLab</h3> },
  { slug: "scanner", categoryIds: ["security", "testing"], card: <h3>Scanner</h3> },
];

function renderCatalog() {
  render(
    <ProjectCatalog
      filterLabel="Filter case studies"
      allCategoriesLabel="All"
      emptyState="No case studies in this category yet."
      projectsTitle="Projects"
      categories={CATEGORIES}
      featuredEntry={FEATURED}
      entries={ENTRIES}
    />,
  );
}

function shownProjectNames() {
  return screen
    .queryAllByRole("heading")
    .map((heading) => heading.textContent)
    .filter((text) => text !== "Projects");
}

/** The heading levels in document order, e.g. [2, 2, 3, 3]. */
function headingLevels() {
  return screen.queryAllByRole("heading").map((heading) => Number(heading.tagName.slice(1)));
}

describe("ProjectCatalog", () => {
  it("shows every project, with All pressed, until a category is chosen", () => {
    renderCatalog();

    expect(screen.getByRole("group", { name: "Filter case studies" })).toBeDefined();
    expect(screen.getByRole("button", { name: "All" }).getAttribute("aria-pressed")).toBe("true");
    expect(shownProjectNames()).toEqual(["Sanitizer", "ResponseLab", "Scanner"]);
  });

  it("filters by category id and marks only the chosen button as pressed", () => {
    renderCatalog();

    fireEvent.click(screen.getByRole("button", { name: "Testing" }));

    expect(shownProjectNames()).toEqual(["ResponseLab", "Scanner"]);
    expect(screen.getByRole("button", { name: "Testing" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "All" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("hides the featured project when it is not in the chosen category", () => {
    renderCatalog();

    fireEvent.click(screen.getByRole("button", { name: "Testing" }));

    expect(screen.queryByRole("heading", { name: "Sanitizer" })).toBeNull();
  });

  it("keeps every project card heading under an h2 in every filter state", () => {
    renderCatalog();

    for (const filterName of ["All", "Security", "Testing"]) {
      fireEvent.click(screen.getByRole("button", { name: filterName }));
      const levels = headingLevels();
      const firstCardHeading = levels.indexOf(3);
      expect(levels.slice(0, firstCardHeading), filterName).toContain(2);
      // No level is skipped going down (h2 → h3 is fine, h2 → h4 is not).
      levels.forEach((level, index) => {
        const previousLevel = levels[index - 1] ?? 2;
        expect(level - previousLevel, filterName).toBeLessThanOrEqual(1);
      });
    }
  });

  it("shows the empty state when no project matches", () => {
    renderCatalog();

    fireEvent.click(screen.getByRole("button", { name: "AI" }));

    expect(shownProjectNames()).toEqual([]);
    expect(screen.getByText("No case studies in this category yet.")).toBeDefined();
  });

  it("returns to every project when All is chosen again", () => {
    renderCatalog();

    fireEvent.click(screen.getByRole("button", { name: "AI" }));
    fireEvent.click(screen.getByRole("button", { name: "All" }));

    expect(shownProjectNames()).toHaveLength(3);
  });
});

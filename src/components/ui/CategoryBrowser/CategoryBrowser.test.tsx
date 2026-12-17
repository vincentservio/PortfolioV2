import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CategoryBrowser, type BrowserCategory } from "./CategoryBrowser";

const CATEGORIES: BrowserCategory[] = [
  { id: "core", label: "Core", icon: <svg />, panel: <p>Core panel</p>, print: "omit" },
  { id: "languages", label: "Languages", icon: <svg />, panel: <p>Languages panel</p> },
  { id: "tools", label: "Tools", icon: <svg />, panel: <a href="/tools">Tools link</a> },
];

function renderBrowser(defaultCategoryId = "core", label = "Skill categories") {
  return render(
    <CategoryBrowser label={label} categories={CATEGORIES} defaultCategoryId={defaultCategoryId} />,
  );
}

function selectedTabName(scope: HTMLElement = document.body) {
  return within(scope)
    .getAllByRole("tab")
    .find((tab) => tab.getAttribute("aria-selected") === "true")?.textContent;
}

/** The panels that are displayed; the others carry the hidden attribute. */
function visiblePanelText(scope: HTMLElement = document.body) {
  return within(scope)
    .getAllByRole("tabpanel")
    .map((panel) => panel.textContent);
}

describe("CategoryBrowser", () => {
  it("names a vertical tab list and selects the default category, with one visible panel", () => {
    renderBrowser("languages");

    const tabList = screen.getByRole("tablist", { name: "Skill categories" });
    expect(tabList.getAttribute("aria-orientation")).toBe("vertical");
    expect(selectedTabName()).toBe("Languages");
    // Each panel also carries its label for paper, so the text starts with it.
    expect(visiblePanelText()).toEqual(["LanguagesLanguages panel"]);
  });

  it("falls back to the first category for an unknown default", () => {
    renderBrowser("missing");

    expect(selectedTabName()).toBe("Core");
  });

  it("connects each tab and its panel in both directions, with no duplicate ids", () => {
    const { container } = renderBrowser();

    for (const tab of screen.getAllByRole("tab")) {
      const panelId = tab.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      expect(panel?.getAttribute("role")).toBe("tabpanel");
      expect(panel?.getAttribute("aria-labelledby")).toBe(tab.id);
    }
    const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("shows the chosen category on click and hides the previous one", () => {
    renderBrowser();

    fireEvent.click(screen.getByRole("tab", { name: "Tools" }));

    expect(selectedTabName()).toBe("Tools");
    expect(visiblePanelText()).toEqual(["ToolsTools link"]);
    // The hidden panels are not displayed, so their links cannot be reached.
    expect(screen.getByRole("link", { name: "Tools link" })).toBeDefined();
    expect(screen.queryByText("Core panel")?.closest("[hidden]")).not.toBeNull();
  });

  it("lets Tab reach only the selected tab (roving focus)", () => {
    renderBrowser("languages");

    expect(screen.getAllByRole("tab").map((tab) => tab.getAttribute("tabindex"))).toEqual([
      "-1",
      "0",
      "-1",
    ]);
  });

  it("moves focus and selection with ArrowDown and ArrowUp, wrapping at both ends", () => {
    renderBrowser();
    const first = screen.getByRole("tab", { name: "Core" });
    first.focus();

    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(selectedTabName()).toBe("Languages");
    expect(document.activeElement?.textContent).toBe("Languages");

    fireEvent.keyDown(document.activeElement ?? first, { key: "ArrowUp" });
    fireEvent.keyDown(document.activeElement ?? first, { key: "ArrowUp" });
    expect(selectedTabName()).toBe("Tools");
    expect(document.activeElement?.textContent).toBe("Tools");

    fireEvent.keyDown(document.activeElement ?? first, { key: "ArrowDown" });
    expect(selectedTabName()).toBe("Core");
  });

  it("jumps to the first and last category with Home and End, and ignores horizontal arrows", () => {
    renderBrowser();
    const first = screen.getByRole("tab", { name: "Core" });
    first.focus();

    fireEvent.keyDown(first, { key: "End" });
    expect(selectedTabName()).toBe("Tools");
    fireEvent.keyDown(document.activeElement ?? first, { key: "Home" });
    expect(selectedTabName()).toBe("Core");
    fireEvent.keyDown(document.activeElement ?? first, { key: "ArrowRight" });
    expect(selectedTabName()).toBe("Core");
  });

  it("offers a labelled select with the same categories and the same selection", () => {
    renderBrowser("languages");

    const select = screen.getByRole("combobox", { name: "Skill categories" });
    expect(
      within(select)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Core", "Languages", "Tools"]);
    expect((select as HTMLSelectElement).value).toBe("languages");

    fireEvent.change(select, { target: { value: "tools" } });

    expect(visiblePanelText()).toEqual(["ToolsTools link"]);
    // The tab list follows, so a wider window shows the same category.
    expect(selectedTabName()).toBe("Tools");
    expect(document.activeElement).not.toBe(screen.getByRole("tab", { name: "Tools" }));
  });

  it("keeps two browsers independent", () => {
    render(
      <>
        <section aria-label="First">
          <CategoryBrowser label="First list" categories={CATEGORIES} defaultCategoryId="core" />
        </section>
        <section aria-label="Second">
          <CategoryBrowser label="Second list" categories={CATEGORIES} defaultCategoryId="tools" />
        </section>
      </>,
    );
    const first = screen.getByRole("region", { name: "First" });
    const second = screen.getByRole("region", { name: "Second" });

    fireEvent.click(within(first).getByRole("tab", { name: "Languages" }));

    expect(selectedTabName(first)).toBe("Languages");
    expect(selectedTabName(second)).toBe("Tools");
  });

  // Which panels print is checked in the browser (resume-contact.spec.ts).
  it("keeps every panel in the document, each labelled for paper", () => {
    renderBrowser();

    const panels = screen.getAllByRole("tabpanel", { hidden: true });
    expect(panels).toHaveLength(CATEGORIES.length);
    expect(panels.map((panel) => panel.querySelector("p")?.textContent)).toEqual([
      "Core",
      "Languages",
      "Tools",
    ]);
  });

  it("hides the category icons from screen readers", () => {
    renderBrowser();

    for (const tab of screen.getAllByRole("tab")) {
      expect(tab.querySelector("svg")?.closest("[aria-hidden]")).not.toBeNull();
    }
  });
});

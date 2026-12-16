import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Tabs, type TabItem } from "./Tabs";

const ITEMS: TabItem[] = [
  { id: "overview", label: "Overview", panel: <p>Overview panel</p> },
  { id: "details", label: "Details", panel: <p>Details panel</p> },
  { id: "limits", label: "Limits", panel: <p>Limits panel</p> },
];

function renderTabs() {
  render(<Tabs label="Example previews" items={ITEMS} />);
}

function selectedTabName() {
  return screen.getAllByRole("tab").find((tab) => tab.getAttribute("aria-selected") === "true")
    ?.textContent;
}

/** The panels a person can perceive: hidden panels are inert and hidden. */
function visiblePanelText() {
  return screen
    .getAllByRole("tabpanel", { hidden: true })
    .filter((panel) => !panel.hasAttribute("inert"))
    .map((panel) => panel.textContent);
}

describe("Tabs", () => {
  it("names the tab list and selects the first tab, with one visible panel", () => {
    renderTabs();

    expect(screen.getByRole("tablist", { name: "Example previews" })).toBeDefined();
    expect(selectedTabName()).toBe("Overview");
    expect(visiblePanelText()).toEqual(["Overview panel"]);
  });

  it("connects each tab and its panel in both directions", () => {
    renderTabs();

    for (const tab of screen.getAllByRole("tab")) {
      const panelId = tab.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      expect(panel?.getAttribute("role")).toBe("tabpanel");
      expect(panel?.getAttribute("aria-labelledby")).toBe(tab.id);
    }
  });

  it("shows the chosen panel on click, never two at once", () => {
    renderTabs();

    fireEvent.click(screen.getByRole("tab", { name: "Limits" }));

    expect(selectedTabName()).toBe("Limits");
    expect(visiblePanelText()).toEqual(["Limits panel"]);
  });

  it("keeps every panel in the document so switching never changes the layout", () => {
    renderTabs();

    expect(screen.getAllByRole("tabpanel", { hidden: true })).toHaveLength(ITEMS.length);
  });

  it("lets Tab reach only the selected tab (roving focus)", () => {
    renderTabs();

    expect(screen.getAllByRole("tab").map((tab) => tab.getAttribute("tabindex"))).toEqual([
      "0",
      "-1",
      "-1",
    ]);
  });

  it("moves focus and selection with the arrow keys, wrapping at both ends", () => {
    renderTabs();
    const [first] = screen.getAllByRole("tab");
    if (!first) throw new Error("No tabs rendered");
    first.focus();

    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(selectedTabName()).toBe("Details");
    expect(document.activeElement?.textContent).toBe("Details");

    fireEvent.keyDown(document.activeElement ?? first, { key: "ArrowLeft" });
    fireEvent.keyDown(document.activeElement ?? first, { key: "ArrowLeft" });
    expect(selectedTabName()).toBe("Limits");
    expect(document.activeElement?.textContent).toBe("Limits");

    fireEvent.keyDown(document.activeElement ?? first, { key: "ArrowRight" });
    expect(selectedTabName()).toBe("Overview");
  });

  it("jumps to the first and last tab with Home and End", () => {
    renderTabs();
    const [first] = screen.getAllByRole("tab");
    if (!first) throw new Error("No tabs rendered");
    first.focus();

    fireEvent.keyDown(first, { key: "End" });
    expect(selectedTabName()).toBe("Limits");
    fireEvent.keyDown(document.activeElement ?? first, { key: "Home" });
    expect(selectedTabName()).toBe("Overview");
    expect(document.activeElement?.textContent).toBe("Overview");
  });

  it("ignores other keys", () => {
    renderTabs();
    const [first] = screen.getAllByRole("tab");
    if (!first) throw new Error("No tabs rendered");

    fireEvent.keyDown(first, { key: "ArrowDown" });
    fireEvent.keyDown(first, { key: "a" });

    expect(selectedTabName()).toBe("Overview");
  });

  it("lets only the visible panel take focus", () => {
    renderTabs();

    expect(
      screen.getAllByRole("tabpanel", { hidden: true }).map((panel) => panel.tabIndex),
    ).toEqual([0, -1, -1]);
  });
});

import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TopicSwitcher, type SwitcherTopic } from "./TopicSwitcher";

// Eight synthetic topics of three rows, as the résumé has: two rows of four buttons.
const TOPICS: SwitcherTopic[] = Array.from({ length: 8 }, (_, index) => ({
  id: `topic-${index}`,
  label: `Topic ${index}`,
  name: index === 5 ? "Topic 5 and more" : `Topic ${index}`,
  rows: [1, 2, 3].map((row) => ({
    id: `row-${row}`,
    content: <h3>{`Topic ${index}, row ${row}`}</h3>,
  })),
}));

function renderSwitcher(defaultTopicId = "topic-0") {
  return render(
    <TopicSwitcher label="Practice topics" topics={TOPICS} defaultTopicId={defaultTopicId} />,
  );
}

function pressedLabels() {
  return within(screen.getByRole("group", { name: "Practice topics" }))
    .getAllByRole("button")
    .filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.textContent);
}

describe("TopicSwitcher", () => {
  it("is a named group of toggle buttons, one pressed, with the region named after it", () => {
    renderSwitcher("topic-2");

    const buttons = within(screen.getByRole("group", { name: "Practice topics" })).getAllByRole(
      "button",
    );
    expect(buttons).toHaveLength(8);
    expect(pressedLabels()).toEqual(["Topic 2"]);
    const region = screen.getByRole("region", { name: "Topic 2" });
    for (const button of buttons) expect(button.getAttribute("aria-controls")).toBe(region.id);
    // Only the shown topic's rows are announced.
    expect(screen.getAllByRole("heading").map((heading) => heading.textContent)).toEqual([
      "Topic 2, row 1",
      "Topic 2, row 2",
      "Topic 2, row 3",
    ]);
  });

  it("gives a button its full name only when it says more than the label", () => {
    renderSwitcher();

    expect(screen.getByRole("button", { name: "Topic 5 and more" }).textContent).toBe("Topic 5");
    expect(screen.getByRole("button", { name: "Topic 1" }).hasAttribute("aria-label")).toBe(false);
  });

  it("falls back to the first topic for an unknown default", () => {
    renderSwitcher("missing");

    expect(pressedLabels()).toEqual(["Topic 0"]);
  });

  it("keeps every topic laid out, the others hidden, inert and aria-hidden", () => {
    const { container } = renderSwitcher();
    fireEvent.click(screen.getByRole("button", { name: "Topic 3" }));

    const lists = [...container.querySelectorAll("section > ul")];
    expect(lists).toHaveLength(8);
    const shown = lists.filter((list) => !list.hasAttribute("aria-hidden"));
    expect(shown).toHaveLength(1);
    expect(shown[0]?.textContent).toContain("Topic 3, row 1");
    expect(shown[0]?.hasAttribute("inert")).toBe(false);
    for (const list of lists.filter((candidate) => candidate !== shown[0])) {
      expect(list.getAttribute("aria-hidden")).toBe("true");
      expect(list.hasAttribute("inert")).toBe(true);
    }
    // One shared grid, sized for three rows.
    expect(container.querySelector("section")?.getAttribute("data-rows")).toBe("3");
  });

  it("moves by column and by row with the arrow keys, and to the ends with Home and End", () => {
    renderSwitcher();
    const buttons = screen.getAllByRole("button");
    const press = (key: string) =>
      fireEvent.keyDown(document.activeElement ?? document.body, { key });
    buttons[0]?.focus();

    press("ArrowRight");
    expect(pressedLabels()).toEqual(["Topic 1"]);
    expect(document.activeElement).toBe(buttons[1]);
    press("ArrowDown");
    expect(pressedLabels()).toEqual(["Topic 5"]);
    expect(document.activeElement).toBe(buttons[5]);
    press("ArrowDown");
    expect(pressedLabels()).toEqual(["Topic 1"]);
    press("ArrowLeft");
    press("ArrowLeft");
    expect(pressedLabels()).toEqual(["Topic 7"]);
    press("Home");
    expect(pressedLabels()).toEqual(["Topic 0"]);
    press("End");
    expect(pressedLabels()).toEqual(["Topic 7"]);
    expect(document.activeElement).toBe(buttons[7]);
  });

  it("ignores other keys, leaving Enter and Space to the native button", () => {
    renderSwitcher();
    const button = screen.getByRole("button", { name: "Topic 4" });

    fireEvent.keyDown(button, { key: "a" });
    expect(pressedLabels()).toEqual(["Topic 0"]);
    fireEvent.click(button);
    expect(pressedLabels()).toEqual(["Topic 4"]);
  });
});

// REVAMP_07.2: every button is its own Tab stop, so the focused button can differ
// from the selected one. The keys move from the button that has focus.
describe("TopicSwitcher keyboard navigation from the focused button", () => {
  const group = () => screen.getByRole("group", { name: "Practice topics" });
  const buttons = () => within(group()).getAllByRole("button");
  /** Moves focus without choosing, as Tab and Shift+Tab do. */
  const focusButton = (index: number) => buttons()[index]?.focus();
  const press = (key: string) =>
    fireEvent.keyDown(document.activeElement ?? document.body, { key });
  function expectFocusedAndSelected(index: number) {
    expect({
      focused: document.activeElement?.textContent,
      selected: pressedLabels(),
    }).toEqual({ focused: `Topic ${index}`, selected: [`Topic ${index}`] });
    expect(document.activeElement).toBe(buttons()[index]);
  }

  it("Tab then ArrowRight moves on from the focused button", () => {
    renderSwitcher("topic-0");
    focusButton(1); // Tab from Topic 0
    expect(pressedLabels()).toEqual(["Topic 0"]);

    press("ArrowRight");
    expectFocusedAndSelected(2);
  });

  it("Shift+Tab then ArrowLeft moves back from the focused button", () => {
    renderSwitcher("topic-7");
    focusButton(6); // Shift+Tab from Topic 7

    press("ArrowLeft");
    expectFocusedAndSelected(5);
  });

  it("ArrowDown and ArrowUp move a row from an unselected focused button", () => {
    renderSwitcher("topic-0");
    focusButton(2);
    press("ArrowDown");
    expectFocusedAndSelected(6);

    fireEvent.click(buttons()[1] as HTMLElement);
    focusButton(4);
    press("ArrowUp");
    expectFocusedAndSelected(0);
  });

  it("Home and End go to the ends whichever button has focus", () => {
    renderSwitcher("topic-3");
    focusButton(5);
    press("Home");
    expectFocusedAndSelected(0);
    focusButton(2);
    press("End");
    expectFocusedAndSelected(7);
  });

  it("Enter and Space choose the focused button, natively", () => {
    renderSwitcher("topic-0");
    focusButton(3);
    // Neither key is handled by the arrow-key handler; the native button turns
    // them into a click.
    press("Enter");
    press(" ");
    expect(pressedLabels()).toEqual(["Topic 0"]);
    fireEvent.click(buttons()[3] as HTMLElement);
    expectFocusedAndSelected(3);
  });

  it("wraps around from the focused button in four columns", () => {
    renderSwitcher("topic-0");
    focusButton(7);
    press("ArrowRight");
    expectFocusedAndSelected(0);

    focusButton(6);
    press("ArrowDown");
    expectFocusedAndSelected(2);

    focusButton(3);
    press("ArrowUp");
    expectFocusedAndSelected(7);

    focusButton(0);
    press("ArrowLeft");
    expectFocusedAndSelected(7);
  });

  it("follows two columns when enlarged text reflows the buttons", () => {
    renderSwitcher("topic-0");
    // The stylesheet's two-column layout, as getComputedStyle reports it.
    group().style.gridTemplateColumns = "100px 100px";
    focusButton(3);
    press("ArrowDown");
    expectFocusedAndSelected(5);

    focusButton(7);
    press("ArrowDown");
    expectFocusedAndSelected(1);

    focusButton(1);
    press("ArrowUp");
    expectFocusedAndSelected(7);

    focusButton(2);
    press("ArrowRight");
    expectFocusedAndSelected(3);
  });
});

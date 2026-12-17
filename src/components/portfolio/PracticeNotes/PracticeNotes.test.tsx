import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PracticeNotes } from "./PracticeNotes";

describe("PracticeNotes", () => {
  it("shows each note's title, description and related practices", () => {
    render(
      <PracticeNotes
        label="Quality"
        tagsLabel="Related practices"
        practices={[
          {
            id: "unit-testing",
            title: "Unit testing",
            icon: "list-checks",
            description: "Synthetic description.",
            tags: ["Integration testing", "Automated testing"],
          },
        ]}
      />,
    );

    const note = within(screen.getByRole("list", { name: "Quality" })).getAllByRole("listitem")[0];
    if (!note) throw new Error("No note rendered");
    expect(within(note).getByRole("heading", { level: 3 }).textContent).toBe("Unit testing");
    expect(within(note).getByText("Synthetic description.")).toBeDefined();
    const tags = within(note).getByRole("list", { name: "Related practices" });
    expect(
      within(tags)
        .getAllByRole("listitem")
        .map((tag) => tag.textContent),
    ).toEqual(["Integration testing", "Automated testing"]);
    // The icon is decorative.
    expect(note.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("shows only the title when a note has no description, tags or icon", () => {
    render(
      <PracticeNotes
        label="Architecture"
        tagsLabel="Related practices"
        practices={[{ id: "api-design", title: "API design" }]}
      />,
    );

    const note = screen.getAllByRole("listitem")[0];
    expect(note?.textContent).toBe("API design");
    expect(note?.querySelector("p, ul, svg")).toBeNull();
  });
});

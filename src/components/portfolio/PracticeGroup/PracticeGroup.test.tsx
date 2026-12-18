import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PracticeGroup } from "./PracticeGroup";

describe("PracticeGroup", () => {
  it("shows the title, summary and named terms, with a decorative drawing", () => {
    const { container } = render(
      <PracticeGroup
        title="Synthetic practice"
        summary="Synthetic summary."
        terms={["First term", "Second term"]}
        termsLabel="Related practices"
        illustration="orbit"
        icon="gauge"
      />,
    );

    expect(screen.getByRole("heading", { level: 3 }).textContent).toBe("Synthetic practice");
    expect(screen.getByText("Synthetic summary.")).toBeDefined();
    const terms = screen.getByRole("list", { name: "Related practices" });
    expect([...terms.querySelectorAll("li")].map((term) => term.textContent)).toEqual([
      "First term",
      "Second term",
    ]);
    const drawing = container.querySelector("[aria-hidden='true']");
    expect(drawing?.querySelector("svg")).not.toBeNull();
  });

  it("shows only the title when there is no summary or term", () => {
    render(
      <PracticeGroup
        title="Title only"
        terms={[]}
        termsLabel="Related practices"
        illustration="chart"
      />,
    );

    expect(screen.queryByRole("paragraph")).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });
});

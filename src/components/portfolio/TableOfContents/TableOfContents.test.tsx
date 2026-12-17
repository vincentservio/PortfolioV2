import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TableOfContents } from "./TableOfContents";

describe("TableOfContents", () => {
  it("is a named navigation landmark of in-page links, in order", () => {
    render(
      <TableOfContents
        title="On this page"
        entries={[
          { id: "problem", label: "Problem" },
          { id: "testing-strategy", label: "Testing strategy" },
        ]}
      />,
    );

    const navigation = screen.getByRole("navigation", { name: "On this page" });
    const links = navigation.querySelectorAll("a");
    expect([...links].map((link) => link.getAttribute("href"))).toEqual([
      "#problem",
      "#testing-strategy",
    ]);
  });

  it("offers a compact row with the same links and landmark", () => {
    render(
      <TableOfContents
        variant="row"
        title="Jump to"
        entries={[
          { id: "experience", label: "Experience" },
          { id: "skills", label: "Skills" },
        ]}
      />,
    );

    const navigation = screen.getByRole("navigation", { name: "Jump to" });
    expect([...navigation.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
      "#experience",
      "#skills",
    ]);
  });

  it("renders nothing when there are no sections", () => {
    const { container } = render(<TableOfContents title="On this page" entries={[]} />);

    expect(container.innerHTML).toBe("");
  });
});

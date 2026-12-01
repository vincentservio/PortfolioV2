import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SectionHeading } from "./SectionHeading";

describe("SectionHeading", () => {
  it("renders an h2 by default", () => {
    render(<SectionHeading title="Experience" />);

    expect(screen.getByRole("heading", { level: 2, name: "Experience" })).toBeDefined();
  });

  it("renders an h3 for nested sections", () => {
    render(<SectionHeading title="Testing strategy" level={3} />);

    expect(screen.getByRole("heading", { level: 3, name: "Testing strategy" })).toBeDefined();
  });

  it("renders the optional description and action", () => {
    render(
      <SectionHeading
        title="Projects"
        description="Selected work"
        action={<a href="#all-projects">View all</a>}
      />,
    );

    expect(screen.getByText("Selected work")).toBeDefined();
    expect(screen.getByRole("link", { name: "View all" })).toBeDefined();
  });

  it("renders no empty description element when none is given", () => {
    const { container } = render(<SectionHeading title="Projects" />);

    expect(container.querySelector("p")).toBeNull();
  });
});

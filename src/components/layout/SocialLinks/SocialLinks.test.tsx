import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SocialLinks } from "./SocialLinks";

describe("SocialLinks", () => {
  it("renders a link for each available destination", () => {
    render(
      <SocialLinks
        label="Professional links"
        unavailableLabel="Link not yet available"
        links={[{ id: "github", label: "GitHub", href: "https://github.com/example" }]}
      />,
    );

    const list = screen.getByRole("list", { name: "Professional links" });
    expect(within(list).getByRole("link", { name: "GitHub" }).getAttribute("href")).toBe(
      "https://github.com/example",
    );
  });

  it("shows a missing destination as unavailable text, not as a dead link", () => {
    render(
      <SocialLinks
        label="Professional links"
        unavailableLabel="Link not yet available"
        links={[
          { id: "github", label: "GitHub", href: "https://github.com/example" },
          { id: "linkedin", label: "LinkedIn", href: null },
        ]}
      />,
    );

    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.queryByRole("link", { name: /LinkedIn/ })).toBeNull();
    expect(screen.getByText("LinkedIn")).toBeDefined();
    expect(screen.getByText("Link not yet available")).toBeDefined();
  });

  it("renders nothing when there are no links", () => {
    const { container } = render(
      <SocialLinks label="Professional links" unavailableLabel="Unavailable" links={[]} />,
    );

    expect(container.innerHTML).toBe("");
  });
});

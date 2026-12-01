import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContactMethods } from "./ContactMethods";

describe("ContactMethods", () => {
  it("links each configured method with its destination as the link text", () => {
    render(
      <ContactMethods
        unavailableLabel="Not available yet"
        methods={[
          { id: "email", label: "Email", href: "mailto:jane@example.com" },
          { id: "github", label: "GitHub", href: "https://github.com/jane" },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: "jane@example.com" }).getAttribute("href")).toBe(
      "mailto:jane@example.com",
    );
    expect(screen.getByRole("link", { name: "github.com/jane" }).getAttribute("href")).toBe(
      "https://github.com/jane",
    );
  });

  it("shows a method without a destination as text, never as a link", () => {
    render(
      <ContactMethods
        unavailableLabel="Not available yet"
        methods={[{ id: "linkedin", label: "LinkedIn", href: null }]}
      />,
    );

    expect(screen.getByText("LinkedIn")).toBeDefined();
    expect(screen.getByText("Not available yet")).toBeDefined();
    expect(screen.queryByRole("link")).toBeNull();
  });
});

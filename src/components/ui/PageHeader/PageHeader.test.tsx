import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageHeader } from "./PageHeader";

describe("PageHeader", () => {
  it("renders the page's only h1 and its description", () => {
    render(<PageHeader title="Résumé" description="A short introduction." />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Résumé");
    expect(screen.getByText("A short introduction.")).toBeDefined();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("puts the back link and the labels before the title", () => {
    render(
      <PageHeader
        title="Clipboard Security Sanitizer"
        description="A privacy-first tool."
        backAction={{ href: "/projects", label: "All case studies" }}
        eyebrow={<span>In development</span>}
      />,
    );

    const backLink = screen.getByRole("link", { name: "All case studies" });
    const title = screen.getByRole("heading", { level: 1 });
    const label = screen.getByText("In development");
    expect(backLink.getAttribute("href")).toBe("/projects");
    // DOCUMENT_POSITION_FOLLOWING: the title comes after the back link and the label.
    expect(backLink.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(label.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

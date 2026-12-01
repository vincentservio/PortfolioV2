import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ArticleLayout } from "./ArticleLayout";

describe("ArticleLayout", () => {
  it("reads the introduction, then the table of contents, then the content", () => {
    render(
      <ArticleLayout
        introduction={<p>Facts</p>}
        tableOfContents={<nav aria-label="On this page">Contents</nav>}
      >
        <p>Body</p>
      </ArticleLayout>,
    );

    const introduction = screen.getByText("Facts");
    const contents = screen.getByRole("navigation", { name: "On this page" });
    const body = screen.getByText("Body");
    expect(
      introduction.compareDocumentPosition(contents) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(contents.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("renders no introduction wrapper without one", () => {
    const { container } = render(
      <ArticleLayout tableOfContents={<nav aria-label="On this page">Contents</nav>}>
        <p>Body</p>
      </ArticleLayout>,
    );

    // The table of contents and the content only.
    expect(container.firstElementChild?.children).toHaveLength(2);
  });
});

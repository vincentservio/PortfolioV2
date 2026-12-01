import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ArticleCard } from "./ArticleCard";

const LABELS = { status: "Draft", topics: "Topics", publishedOn: "Published" };

describe("ArticleCard", () => {
  it("links its title to the article and says it is a draft in text", () => {
    render(
      <ArticleCard
        title="Debugging UTF-8 Boundary Failures in Rust"
        summary="Why byte offsets broke."
        href="/writing/utf8-boundary-failures"
        status="draft"
        topics={["Rust", "Debugging"]}
        labels={LABELS}
      />,
    );

    expect(
      screen
        .getByRole("link", { name: "Debugging UTF-8 Boundary Failures in Rust" })
        .getAttribute("href"),
    ).toBe("/writing/utf8-boundary-failures");
    expect(screen.getByRole("heading", { level: 3 })).toBeDefined();
    expect(screen.getByText("Draft")).toBeDefined();
    expect(screen.getByRole("list", { name: "Topics" }).children).toHaveLength(2);
  });

  it("shows no date unless a real publication date is given", () => {
    const { container, rerender } = render(
      <ArticleCard
        title="Testing a Sanitizer"
        summary="How it is tested."
        href="/writing/sanitizer"
        status="draft"
        topics={["Testing"]}
        labels={LABELS}
      />,
    );
    expect(container.querySelector("time")).toBeNull();

    rerender(
      <ArticleCard
        title="Testing a Sanitizer"
        summary="How it is tested."
        href="/writing/sanitizer"
        status="published"
        topics={["Testing"]}
        labels={{ ...LABELS, status: "Published" }}
        publishedOn="2026-11-20"
      />,
    );
    expect(container.querySelector("time")?.getAttribute("datetime")).toBe("2026-11-20");
  });

  it("renders the featured variant with an eyebrow and an h2", () => {
    render(
      <ArticleCard
        title="Featured note"
        summary="Summary."
        href="/writing/featured-note"
        status="draft"
        topics={["Testing"]}
        labels={LABELS}
        variant="featured"
        headingLevel={2}
        eyebrow="Featured article"
      />,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Featured note" })).toBeDefined();
    expect(screen.getByText("Featured article")).toBeDefined();
  });
});

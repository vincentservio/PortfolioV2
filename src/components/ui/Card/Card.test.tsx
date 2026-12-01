import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Card } from "./Card";

describe("Card", () => {
  it("renders whatever content it is given", () => {
    render(
      <Card>
        <h3>Card title</h3>
        <p>Card body</p>
      </Card>,
    );

    expect(screen.getByRole("heading", { name: "Card title" })).toBeDefined();
    expect(screen.getByText("Card body")).toBeDefined();
  });

  it("can render as a labelled section landmark", () => {
    render(
      <Card as="section" aria-labelledby="card-heading">
        <h2 id="card-heading">Featured project</h2>
      </Card>,
    );

    expect(screen.getByRole("region", { name: "Featured project" })).toBeDefined();
  });

  it("can render as an article for self-contained content", () => {
    render(
      <Card as="article" variant="elevated">
        <p>Article content</p>
      </Card>,
    );

    expect(screen.getByRole("article")).toBeDefined();
  });
});

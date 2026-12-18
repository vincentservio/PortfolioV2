import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PracticeCatalog } from "./PracticeCatalog";

describe("PracticeCatalog", () => {
  it("lists every practice once, under its category label", () => {
    const { container } = render(
      <PracticeCatalog
        tagsLabel="Related practices"
        categories={[
          {
            id: "craft",
            label: "Craft",
            icon: "shield-check",
            practices: [
              { id: "one", title: "Synthetic one", description: "Synthetic description." },
              { id: "two", title: "Synthetic two", tags: ["Synthetic tag"] },
            ],
          },
          {
            id: "delivery",
            label: "Delivery",
            icon: "rocket",
            practices: [{ id: "three", title: "Synthetic three" }],
          },
        ]}
      />,
    );

    expect([...container.querySelectorAll("h3")].map((title) => title.textContent)).toEqual([
      "Synthetic one",
      "Synthetic two",
      "Synthetic three",
    ]);
    expect(screen.getByRole("list", { name: "Craft" })).toBeDefined();
    expect(screen.getByText("Synthetic description.")).toBeDefined();
    expect(screen.getByRole("list", { name: "Related practices" }).textContent).toBe(
      "Synthetic tag",
    );
  });
});

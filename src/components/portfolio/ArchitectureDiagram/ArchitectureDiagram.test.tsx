import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ArchitectureDiagram } from "./ArchitectureDiagram";

describe("ArchitectureDiagram", () => {
  it("is a figure named by its caption, with the stages as an ordered list", () => {
    render(
      <ArchitectureDiagram
        caption="Data flow"
        stages={[
          { name: "Capture", description: "Reads the clipboard" },
          { name: "Detect", description: "Finds secrets" },
          { name: "Redact", description: "Replaces them" },
        ]}
      />,
    );

    const figure = screen.getByRole("figure", { name: "Data flow" });
    const stages = within(figure).getAllByRole("listitem");
    expect(stages.map((stage) => stage.querySelector("p")?.textContent)).toEqual([
      "Capture",
      "Detect",
      "Redact",
    ]);
    expect(within(figure).getByRole("list").tagName).toBe("OL");
  });
});

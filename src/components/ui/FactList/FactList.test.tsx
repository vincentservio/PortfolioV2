import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FactItem, FactList, type FactListLayout } from "./FactList";

describe("FactList", () => {
  it.each<FactListLayout>(["rows", "inline", "stacked"])(
    "pairs each name with its values in a description list (%s)",
    (layout) => {
      const { container } = render(
        <FactList layout={layout}>
          <FactItem term="Technologies">
            <dd>TypeScript</dd>
            <dd>Rust</dd>
          </FactItem>
          <FactItem term="Project">
            <dd>Sanitizer</dd>
          </FactItem>
        </FactList>,
      );

      expect(container.querySelectorAll("dl")).toHaveLength(1);
      const terms = screen.getAllByRole("term");
      expect(terms.map((term) => term.textContent)).toEqual(["Technologies", "Project"]);
      // Each dd follows its own dt inside one group, so the pairing survives styling.
      expect(terms[0]?.parentElement?.querySelectorAll("dd")).toHaveLength(2);
      expect(terms[1]?.parentElement?.textContent).toBe("ProjectSanitizer");
    },
  );
});

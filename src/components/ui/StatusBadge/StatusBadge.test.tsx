import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatusBadge, type StatusTone } from "./StatusBadge";

describe("StatusBadge", () => {
  it.each<StatusTone>(["success", "info", "warning", "error", "neutral"])(
    "shows the status text for the %s tone, so color is never the only signal",
    (tone) => {
      const { container } = render(<StatusBadge tone={tone}>Completed</StatusBadge>);

      expect(container.textContent).toBe("Completed");
    },
  );

  it("hides the decorative indicator from assistive technology", () => {
    const { container } = render(<StatusBadge tone="success">Completed</StatusBadge>);

    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});

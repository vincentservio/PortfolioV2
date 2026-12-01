import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RedactionPreview } from "./RedactionPreview";

describe("RedactionPreview", () => {
  it("is a figure named by a caption that says it is an illustration", () => {
    render(
      <RedactionPreview
        windowTitle="Clipboard Sanitizer"
        inputLabel="Clipboard input"
        input={[{ key: "API_KEY", value: "sk_example_123" }]}
        outputSummary="1 sensitive value redacted"
        output={[{ key: "API_KEY", value: "[REDACTED]" }]}
        caption="Illustration with synthetic values, not a product screenshot."
      />,
    );

    expect(
      screen.getByRole("figure", {
        name: "Illustration with synthetic values, not a product screenshot.",
      }),
    ).toBeDefined();
    expect(screen.getByText("API_KEY=sk_example_123")).toBeDefined();
    expect(screen.getByText("API_KEY=[REDACTED]")).toBeDefined();
  });
});

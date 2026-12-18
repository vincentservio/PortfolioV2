import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PRACTICE_ILLUSTRATIONS } from "@/lib/content/schemas";

import { PracticeIllustration } from "./PracticeIllustration";

describe("PracticeIllustration", () => {
  it.each(PRACTICE_ILLUSTRATIONS)("draws %s out of the accessibility tree", (scene) => {
    const { container } = render(<PracticeIllustration scene={scene} icon="bug" />);

    const drawing = container.firstElementChild;
    expect(drawing?.getAttribute("aria-hidden")).toBe("true");
    expect(drawing?.textContent).toBe("");
  });
});

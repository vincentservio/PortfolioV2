import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ExperienceTimeline } from "./ExperienceTimeline";

const POSITIONS = [
  {
    id: "current",
    role: "Software Engineer II",
    organization: "Example Co",
    period: "2022 – Present",
    summary: "Built developer tools.",
  },
  {
    id: "previous",
    role: "Software Engineer",
    organization: "Sample Inc",
    period: "2019 – 2022",
    summary: "Shipped full-stack features.",
  },
];
const ACTION = { label: "View full experience", href: "/resume" };

describe("ExperienceTimeline", () => {
  it("lists positions in order with each role as an h3", () => {
    render(<ExperienceTimeline title="Experience" positions={POSITIONS} action={ACTION} />);

    const roles = screen
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    expect(roles).toEqual(["Software Engineer II", "Software Engineer"]);
    expect(screen.getByText("Example Co")).toBeDefined();
    expect(screen.getByRole("link", { name: "View full experience" }).getAttribute("href")).toBe(
      "/resume",
    );
  });

  it("shows the total only when one is provided", () => {
    const { rerender } = render(
      <ExperienceTimeline title="Experience" positions={POSITIONS} action={ACTION} />,
    );
    expect(screen.queryByText("5+ years")).toBeNull();

    rerender(
      <ExperienceTimeline
        title="Experience"
        totalExperience="5+ years"
        positions={POSITIONS}
        action={ACTION}
      />,
    );
    expect(screen.getByText("5+ years")).toBeDefined();
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ExperienceDetails } from "./ExperienceDetails";

const LABELS = { achievements: "Selected accomplishments", technologies: "Technologies" };

describe("ExperienceDetails", () => {
  it("shows every detail a position has, in order", () => {
    render(
      <ExperienceDetails
        labels={LABELS}
        positions={[
          {
            id: "current",
            role: "Software Engineer II",
            organization: "Example Co",
            period: "Mar 2022 – Present",
            location: "Remote",
            description: "Owned the CI pipeline.",
            achievements: ["Cut build time."],
            technologies: ["Rust", "TypeScript"],
          },
          {
            id: "previous",
            role: "Software Engineer",
            organization: "Sample Inc",
            period: "Jan 2019 – Feb 2022",
          },
        ]}
      />,
    );

    const roles = screen
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    expect(roles).toEqual(["Software Engineer II", "Software Engineer"]);
    expect(screen.getByText("Mar 2022 – Present")).toBeDefined();
    expect(screen.getByText("Remote")).toBeDefined();
    expect(screen.getByRole("list", { name: "Selected accomplishments" }).children).toHaveLength(1);
    expect(screen.getByRole("list", { name: "Technologies" }).children).toHaveLength(2);
  });

  it("leaves out the sections a position does not have", () => {
    render(
      <ExperienceDetails
        labels={LABELS}
        positions={[
          { id: "only", role: "Engineer", organization: "Example Co", period: "2020 – 2021" },
        ]}
      />,
    );

    expect(screen.queryByRole("list", { name: "Selected accomplishments" })).toBeNull();
    expect(screen.queryByRole("list", { name: "Technologies" })).toBeNull();
  });
});

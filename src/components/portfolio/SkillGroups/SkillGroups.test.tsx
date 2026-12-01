import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkillGroups } from "./SkillGroups";

describe("SkillGroups", () => {
  it("lists each group's skills under the group name, with no ratings", () => {
    const { container } = render(
      <SkillGroups
        groups={[
          { id: "languages", label: "Languages", skills: ["Rust", "TypeScript"] },
          { id: "databases", label: "Databases", skills: ["PostgreSQL"] },
        ]}
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Languages" })).toBeDefined();
    expect(screen.getByRole("list", { name: "Languages" }).children).toHaveLength(2);
    expect(screen.getByRole("list", { name: "Databases" }).children).toHaveLength(1);
    expect(container.querySelector("progress, meter")).toBeNull();
  });
});

import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkillGroups } from "./SkillGroups";

describe("SkillGroups", () => {
  it("lists each group's skills under the group name, with no ratings", () => {
    const { container } = render(
      <SkillGroups
        groups={[
          {
            id: "languages",
            label: "Languages",
            skills: [
              { name: "Rust", logoSrc: null },
              { name: "TypeScript", logoSrc: null },
            ],
          },
          { id: "databases", label: "Databases", skills: [{ name: "PostgreSQL", logoSrc: null }] },
        ]}
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Languages" })).toBeDefined();
    expect(screen.getByRole("list", { name: "Languages" }).children).toHaveLength(2);
    expect(screen.getByRole("list", { name: "Databases" }).children).toHaveLength(1);
    expect(container.querySelector("progress, meter")).toBeNull();
  });

  it("shows a configured logo as a decorative image and keeps the name as text", () => {
    render(
      <SkillGroups
        groups={[
          {
            id: "languages",
            label: "Languages",
            skills: [
              { name: "TypeScript", logoSrc: "/images/technologies/typescript.svg" },
              { name: "SQL", logoSrc: null },
            ],
          },
        ]}
      />,
    );

    const [withLogo, textOnly] = within(
      screen.getByRole("list", { name: "Languages" }),
    ).getAllByRole("listitem");
    expect(withLogo?.textContent).toBe("TypeScript");
    expect(withLogo?.querySelector("img")?.getAttribute("src")).toBe(
      "/images/technologies/typescript.svg",
    );
    expect(withLogo?.querySelector("img")?.getAttribute("alt")).toBe("");
    expect(textOnly?.textContent).toBe("SQL");
    expect(textOnly?.querySelector("img")).toBeNull();
  });

  it("lists names alone in the text variant, in the same group and grid markup", () => {
    const { container } = render(
      <SkillGroups
        variant="text"
        groups={[
          { id: "practices", label: "Practices", skills: ["Code Reviews", "System Design"] },
        ]}
      />,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Practices" })).toBeDefined();
    const items = within(screen.getByRole("list", { name: "Practices" })).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(["Code Reviews", "System Design"]);
    // No logo, icon or empty logo slot: the names start at the column edge.
    expect(container.querySelector("img, [aria-hidden]")).toBeNull();
  });
});

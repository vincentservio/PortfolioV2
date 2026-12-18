import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TechnologyList } from "./TechnologyList";

describe("TechnologyList", () => {
  it("lists each technology as a named row, with no ratings", () => {
    const { container } = render(
      <TechnologyList
        label="Languages"
        technologies={[
          { name: "Rust", logoSrc: null },
          { name: "TypeScript", logoSrc: "/images/technologies/typescript.svg", kind: "logo" },
        ]}
      />,
    );

    const items = within(screen.getByRole("list", { name: "Languages" })).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(["Rust", "TypeScript"]);
    expect(container.querySelector("progress, meter")).toBeNull();
  });

  it("shows a configured logo as a decorative image and keeps a missing one as text", () => {
    render(
      <TechnologyList
        label="Languages"
        technologies={[
          { name: "TypeScript", logoSrc: "/images/technologies/typescript.svg", kind: "logo" },
          { name: "SQL", logoSrc: null },
        ]}
      />,
    );

    const [withLogo, textOnly] = screen.getAllByRole("listitem");
    expect(withLogo?.querySelector("img")?.getAttribute("src")).toBe(
      "/images/technologies/typescript.svg",
    );
    expect(withLogo?.querySelector("img")?.getAttribute("alt")).toBe("");
    expect(textOnly?.querySelector("img")).toBeNull();
    expect(textOnly?.textContent).toBe("SQL");
  });

  it("keeps the required link on a logo and makes nothing else interactive", () => {
    render(
      <TechnologyList
        label="Frontend"
        technologies={[
          {
            name: "React",
            logoSrc: "/images/technologies/react.svg",
            kind: "logo",
            link: "https://react.dev",
          },
          { name: "Redux", logoSrc: "/images/technologies/redux.svg", kind: "logo" },
        ]}
      />,
    );

    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "https://react.dev",
    ]);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

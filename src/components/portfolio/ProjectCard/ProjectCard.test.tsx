import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProjectCard } from "./ProjectCard";

describe("ProjectCard", () => {
  it("is an article whose single link is the project name", () => {
    render(
      <ProjectCard
        name="ResponseLab"
        summary="An API response stress lab."
        status="planned"
        statusLabel="Planned"
        technologies={["TypeScript", "Docker"]}
        technologiesLabel="Technologies"
        href="/projects"
      />,
    );

    expect(screen.getByRole("article")).toBeDefined();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(screen.getByRole("link", { name: "ResponseLab" }).getAttribute("href")).toBe(
      "/projects",
    );
    expect(screen.getByRole("heading", { level: 3, name: "ResponseLab" })).toBeDefined();
  });

  it("states the status in text and lists the technologies", () => {
    render(
      <ProjectCard
        name="ResponseLab"
        summary="An API response stress lab."
        status="inDevelopment"
        statusLabel="In development"
        technologies={["TypeScript", "Docker"]}
        technologiesLabel="Technologies"
        href="/projects"
      />,
    );

    expect(screen.getByText("In development")).toBeDefined();
    expect(screen.getByRole("list", { name: "Technologies" }).children).toHaveLength(2);
  });
});

describe("ProjectCard icon", () => {
  it("shows a decorative icon inside the heading without changing its name", () => {
    render(
      <ProjectCard
        name="ResponseLab"
        summary="An API response stress lab."
        status="planned"
        statusLabel="Planned"
        technologies={[]}
        technologiesLabel="Technologies"
        href="/projects/response-lab"
        icon="layers"
      />,
    );

    const heading = screen.getByRole("heading", { level: 3, name: "ResponseLab" });
    expect(heading.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("shows no icon when none is given (the catalog)", () => {
    render(
      <ProjectCard
        name="ResponseLab"
        summary="An API response stress lab."
        status="planned"
        statusLabel="Planned"
        technologies={[]}
        technologiesLabel="Technologies"
        href="/projects/response-lab"
      />,
    );

    expect(screen.getByRole("heading", { level: 3 }).querySelector("svg")).toBeNull();
  });
});

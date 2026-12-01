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

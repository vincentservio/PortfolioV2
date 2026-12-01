import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DemoCard } from "./DemoCard";

const LABELS = {
  project: "Project",
  duration: "Duration",
  availability: "Recording planned",
  noPreview: "No preview yet",
};

describe("DemoCard", () => {
  it("links its title to the demonstration and states availability in text", () => {
    render(
      <DemoCard
        title="Sanitizer walkthrough"
        summary="Shows redaction."
        href="/demos/sanitizer-walkthrough"
        projectName="Clipboard Security Sanitizer"
        availability="planned"
        labels={LABELS}
      />,
    );

    expect(screen.getByRole("link", { name: "Sanitizer walkthrough" }).getAttribute("href")).toBe(
      "/demos/sanitizer-walkthrough",
    );
    expect(screen.getByRole("heading", { level: 2, name: "Sanitizer walkthrough" })).toBeDefined();
    expect(screen.getByText("Recording planned")).toBeDefined();
    expect(screen.getByText("Clipboard Security Sanitizer")).toBeDefined();
  });

  it("shows no duration and no image until a recording exists", () => {
    const { container } = render(
      <DemoCard
        title="Sanitizer walkthrough"
        summary="Shows redaction."
        href="/demos/sanitizer-walkthrough"
        projectName="Clipboard Security Sanitizer"
        availability="planned"
        labels={LABELS}
      />,
    );

    expect(screen.queryByText("Duration")).toBeNull();
    expect(container.querySelector("img, video")).toBeNull();
    expect(screen.getByText("No preview yet")).toBeDefined();
  });

  it("shows the poster image and duration of an available recording, never the video", () => {
    const { container } = render(
      <DemoCard
        title="Sanitizer walkthrough"
        summary="Shows redaction."
        href="/demos/sanitizer-walkthrough"
        projectName="Clipboard Security Sanitizer"
        availability="available"
        labels={{ ...LABELS, availability: "Recording available" }}
        posterSrc="/images/walkthrough.jpg"
        duration="1:45"
        headingLevel={3}
      />,
    );

    expect(container.querySelector("img")?.getAttribute("alt")).toBe("");
    expect(container.querySelector("video")).toBeNull();
    expect(screen.getByText("1:45")).toBeDefined();
    expect(screen.getByRole("heading", { level: 3 })).toBeDefined();
  });
});

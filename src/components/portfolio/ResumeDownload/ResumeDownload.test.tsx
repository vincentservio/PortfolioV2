import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ResumeDownload } from "./ResumeDownload";

describe("ResumeDownload", () => {
  it("is a plain download link to the PDF when one is configured", () => {
    render(
      <ResumeDownload
        href="/resume/jane-doe-resume.pdf"
        label="Download résumé (PDF)"
        unavailableMessage="No PDF yet."
      />,
    );

    const link = screen.getByRole("link", { name: "Download résumé (PDF)" });
    expect(link.getAttribute("href")).toBe("/resume/jane-doe-resume.pdf");
    expect(link.hasAttribute("download")).toBe(true);
  });

  it("shows a note and no link or button when there is no PDF", () => {
    const { container } = render(
      <ResumeDownload href={null} label="Download résumé (PDF)" unavailableMessage="No PDF yet." />,
    );

    expect(screen.getByText("No PDF yet.")).toBeDefined();
    expect(container.querySelector("a, button")).toBeNull();
  });
});

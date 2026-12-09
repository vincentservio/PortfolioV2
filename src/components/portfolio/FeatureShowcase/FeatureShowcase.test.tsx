import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ShowcasePreview } from "@/lib/content/schemas";

import { FeatureShowcase } from "./FeatureShowcase";

const WITH_IMAGE: ShowcasePreview = {
  id: "workspace",
  label: "Workspace",
  description: "The main window with synthetic content.",
  image: { src: "/images/projects/example/workspace.webp", alt: "The example main window" },
  recordingHref: null,
};

const WITHOUT_IMAGE: ShowcasePreview = {
  id: "export",
  label: "Export",
  description: "Exporting a synthetic report.",
  image: null,
  recordingHref: "/demos/example-export",
};

const LABELS = {
  label: "Feature previews",
  placeholderMessage: "Screenshot to be added",
  recordingLabel: "Watch the recording",
  expandLabel: "View larger",
  closeLabel: "Close larger view",
};

describe("FeatureShowcase", () => {
  it("shows a configured screenshot with its alternative text and description", () => {
    render(<FeatureShowcase {...LABELS} previews={[WITH_IMAGE]} />);

    const image = screen.getByRole("img", { name: "The example main window" });
    expect(image.getAttribute("src")).toBe("/images/projects/example/workspace.webp");
    expect(screen.getByRole("figure").textContent).toContain(WITH_IMAGE.description);
    expect(screen.queryByText(LABELS.placeholderMessage)).toBeNull();
    // A real screenshot can be opened larger.
    expect(screen.getByRole("button", { name: /View larger/ })).toBeDefined();
  });

  it("shows an honest placeholder, never an image, until the screenshot exists", () => {
    render(<FeatureShowcase {...LABELS} previews={[WITHOUT_IMAGE]} />);

    expect(screen.getByText(LABELS.placeholderMessage)).toBeDefined();
    expect(screen.queryByRole("img", { name: /./ })).toBeNull();
    // Nothing to enlarge: no expand control and no dialog for a placeholder.
    expect(screen.queryByRole("button", { name: /View larger/ })).toBeNull();
    expect(document.querySelector("dialog")).toBeNull();
  });

  it("shows a single preview without a tab list", () => {
    render(<FeatureShowcase {...LABELS} previews={[WITH_IMAGE]} />);

    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByRole("tab")).toBeNull();
  });

  it("offers one tab per preview, labelled from content, when there are several", () => {
    render(<FeatureShowcase {...LABELS} previews={[WITH_IMAGE, WITHOUT_IMAGE]} />);

    const tabList = screen.getByRole("tablist", { name: LABELS.label });
    expect(
      within(tabList)
        .getAllByRole("tab")
        .map((tab) => tab.textContent),
    ).toEqual(["Workspace", "Export"]);
  });

  it("links to a preview's recording only when it has one", () => {
    render(<FeatureShowcase {...LABELS} previews={[WITH_IMAGE, WITHOUT_IMAGE]} />);

    const links = screen.getAllByRole("link", { name: LABELS.recordingLabel, hidden: true });
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["/demos/example-export"]);
  });
});

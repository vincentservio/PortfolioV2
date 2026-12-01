import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Metric } from "@/lib/content/schemas";

import { ProjectMetrics } from "./ProjectMetrics";

const METRICS: Metric[] = [
  {
    id: "passing-tests",
    icon: "tests",
    value: "230",
    label: "Passing tests",
    claimStatus: "verified",
    evidenceUrl: "https://github.com/example/repo/actions/runs/1",
  },
  {
    id: "coverage",
    icon: "coverage",
    value: "98%",
    label: "Test coverage",
    claimStatus: "reported",
    // A link alone never makes a claim look verified.
    evidenceUrl: "https://example.com/coverage-report",
  },
  // Verified against private evidence: the loader has already removed the
  // evidenceNote, so the component never receives it.
  {
    id: "latency",
    icon: "speed",
    value: "< 50 ms",
    label: "Latency (p95)",
    claimStatus: "verified",
  },
];

describe("ProjectMetrics", () => {
  it("renders each metric's value and label in a named region", () => {
    render(
      <ProjectMetrics label="Engineering metrics" verifiedLabel="Verified" metrics={METRICS} />,
    );

    expect(screen.getByRole("region", { name: "Engineering metrics" })).toBeDefined();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("230")).toBeDefined();
    expect(screen.getByText("Test coverage")).toBeDefined();
  });

  it("labels only verified metrics, linking the label when the evidence is public", () => {
    render(
      <ProjectMetrics label="Engineering metrics" verifiedLabel="Verified" metrics={METRICS} />,
    );

    expect(screen.getAllByText("Verified")).toHaveLength(2);
    const evidenceLinks = screen.getAllByRole("link");
    expect(evidenceLinks).toHaveLength(1);
    expect(evidenceLinks[0]?.getAttribute("href")).toBe(METRICS[0]?.evidenceUrl);
  });
});

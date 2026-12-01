import { describe, expect, it } from "vitest";

import {
  getCaseStudy,
  getMetrics,
  getProject,
  getProjects,
  withoutPrivateEvidence,
} from "@/lib/content/loadContent";
import { ContentError, parseContent } from "@/lib/content/parseContent";
import { findContentReferenceErrors } from "@/lib/content/releaseChecks";
import { metricsSchema, projectsSchema } from "@/lib/content/schemas";

// The real project content, read through the same loaders the pages use. The
// release rules for it are tested with synthetic content in releaseCheck.test.ts.
describe("project content", () => {
  it("has no broken links between content files", () => {
    expect(findContentReferenceErrors()).toEqual([]);
  });

  it("resolves every project slug, and nothing else", () => {
    for (const project of getProjects().projects) {
      expect(getProject(project.slug)?.name).toBe(project.name);
    }
    expect(getProject("does-not-exist")).toBeUndefined();
  });

  it("gives every project a case study whose headings have unique anchors", () => {
    for (const { slug } of getProjects().projects) {
      const { headings } = getCaseStudy(slug);
      const ids = headings.map((heading) => heading.id);
      expect(new Set(ids).size, slug).toBe(ids.length);
    }
  });

  it("names the missing file when a case study does not exist", () => {
    expect(() => getCaseStudy("does-not-exist")).toThrow(ContentError);
    expect(() => getCaseStudy("does-not-exist")).toThrow(
      "content/case-studies/does-not-exist.md: case study could not be read",
    );
  });
});

describe("private evidence", () => {
  it("removes evidenceNote and keeps everything else", () => {
    const claim = {
      label: "Latency (p95)",
      claimStatus: "verified",
      evidenceNote: "Synthetic private note",
    };

    expect(withoutPrivateEvidence(claim)).toEqual({
      label: "Latency (p95)",
      claimStatus: "verified",
    });
    expect(claim.evidenceNote).toBe("Synthetic private note");
  });

  // Deterministic, whether or not the repository's YAML has evidence notes: this
  // parses synthetic records with notes through the real schemas, then applies
  // the projection the page loaders use (getMetrics, getProjects).
  it("keeps a synthetic note through parsing, then removes it from the public records", () => {
    const syntheticNote = "SYNTHETIC-PRIVATE-NOTE do not publish";
    const storedMetrics = parseContent(
      "content/data/metrics.yaml",
      [
        "metrics:",
        "  - id: latency",
        "    icon: speed",
        '    value: "< 50 ms"',
        "    label: Latency (p95)",
        "    claimStatus: verified",
        `    evidenceNote: ${syntheticNote}`,
      ].join("\n"),
      metricsSchema,
    ).metrics;
    const storedProjects = parseContent(
      "content/data/projects.yaml",
      [
        "categories:",
        "  - { id: testing, label: Testing }",
        "overview: []",
        "projects:",
        "  - slug: response-lab",
        "    name: ResponseLab",
        "    summary: An API response stress lab.",
        "    status: planned",
        "    technologies: [TypeScript]",
        "    categories: [testing]",
        "    isFeatured: true",
        "    claimStatus: verified",
        `    evidenceNote: ${syntheticNote}`,
      ].join("\n"),
      projectsSchema,
    ).projects;

    // The release tooling still sees the stored note...
    expect(storedMetrics[0]?.evidenceNote).toBe(syntheticNote);
    expect(storedProjects[0]?.evidenceNote).toBe(syntheticNote);
    // ...but nothing the pages receive contains it.
    const publicRecords = [
      ...storedMetrics.map(withoutPrivateEvidence),
      ...storedProjects.map(withoutPrivateEvidence),
    ];
    expect(JSON.stringify(publicRecords)).not.toContain(syntheticNote);
  });

  it("never returns an evidenceNote from the page loaders", () => {
    const loaded = [...getMetrics(), ...getProjects().projects];

    for (const record of loaded) expect(record).not.toHaveProperty("evidenceNote");
  });
});

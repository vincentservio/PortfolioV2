import { describe, expect, it } from "vitest";

import {
  getCaseStudy,
  getMetrics,
  getProject,
  findShowcaseReferenceErrors,
  getProjects,
  getShowcasePreviews,
  withoutPrivateEvidence,
} from "@/lib/content/loadContent";
import { ContentError, parseContent } from "@/lib/content/parseContent";
import { findContentReferenceErrors } from "@/lib/content/releaseChecks";
import { metricsSchema, projectsSchema, type Demo, type Project } from "@/lib/content/schemas";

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

// REVAMP_02.2: the references in a project's feature previews, checked against
// the real public/ folder and synthetic demonstrations.
describe("feature preview references", () => {
  const project: Project = {
    slug: "response-lab",
    name: "ResponseLab",
    summary: "An API response stress lab.",
    status: "planned",
    technologies: ["TypeScript"],
    categories: ["testing"],
    isFeatured: true,
    claimStatus: "reported",
    showcase: [
      {
        id: "workspace",
        label: "Workspace",
        description: "The main window.",
        availability: "unconfirmed",
        image: { src: "/images/projects/response-lab/does-not-exist.webp", alt: "Main window" },
        demo: "other-project-demo",
      },
      {
        id: "export",
        label: "Export",
        description: "Exporting a report.",
        availability: "confirmed",
        demo: "removed-demo",
      },
    ],
  };
  const demos: Demo[] = [
    {
      slug: "other-project-demo",
      project: "another-project",
      title: "Another project",
      summary: "A synthetic recording.",
      availability: "planned",
    },
  ];

  it("names a missing screenshot, a demo of another project and an unknown demo", () => {
    const source = 'content/data/projects.yaml: "response-lab" showcase';
    expect(findShowcaseReferenceErrors(project, demos)).toEqual([
      `${source} "workspace" refers to "/images/projects/response-lab/does-not-exist.webp", which is not in public/`,
      `${source} "workspace": demo "other-project-demo" shows the project "another-project"`,
      `${source} "export": demo "removed-demo" is not a demonstration slug`,
    ]);
  });

  it("finds nothing to report for a project without previews", () => {
    expect(findShowcaseReferenceErrors({ ...project, showcase: undefined }, demos)).toEqual([]);
  });

  it("publishes only confirmed previews from the real content, each with a real screenshot or none", () => {
    const { featuredProject } = getProjects();
    const previews = getShowcasePreviews(featuredProject);
    const confirmedIds = (featuredProject.showcase ?? [])
      .filter((feature) => feature.availability === "confirmed")
      .map((feature) => feature.id);

    expect(previews.map((preview) => preview.id)).toEqual(confirmedIds);
  });
});

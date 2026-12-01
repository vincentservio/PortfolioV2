import { describe, expect, it } from "vitest";

import {
  metricsSchema,
  navigationCopySchema,
  PRIMARY_NAVIGATION_ROUTES,
  profileSchema,
  projectsSchema,
  socialsSchema,
} from "./schemas";

function socialLinksWith(href: string) {
  return { links: [{ id: "github", label: "GitHub", href }] };
}

const COMPLETE_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "projects", label: "Case Studies" },
  { id: "demos", label: "Demos" },
  { id: "writing", label: "Writing" },
  { id: "resume", label: "Résumé" },
];

function navigationWith(items: object[], contactHref = "/contact") {
  return {
    primaryNavigation: { label: "Primary", items },
    contactAction: { label: "Contact", href: contactHref },
  };
}

function issueMessages(input: unknown): string[] {
  const result = navigationCopySchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe("socialsSchema", () => {
  it.each([
    "https://github.com/example",
    "mailto:name@example.com",
    "[PLACEHOLDER: GitHub profile URL]",
  ])("accepts %j", (href) => {
    expect(socialsSchema.safeParse(socialLinksWith(href)).success).toBe(true);
  });

  it.each([
    "javascript:alert(1)",
    "http://github.com/example",
    "github.com/example",
    "data:text/html,hello",
    "//github.com/example",
    "https://user:secret@github.com",
  ])("rejects the unsafe or incomplete link %j", (href) => {
    expect(socialsSchema.safeParse(socialLinksWith(href)).success).toBe(false);
  });
});

describe("navigationCopySchema", () => {
  it("accepts all five items and derives each route from its id, in content order", () => {
    const reorderedItems = [...COMPLETE_ITEMS].reverse();

    const result = navigationCopySchema.parse(navigationWith(reorderedItems));

    expect(result.primaryNavigation.items.map((item) => item.id)).toEqual(
      reorderedItems.map((item) => item.id),
    );
    for (const item of result.primaryNavigation.items) {
      expect(item.href).toBe(PRIMARY_NAVIGATION_ROUTES[item.id]);
    }
  });

  it("names a missing required item", () => {
    const itemsWithoutResume = COMPLETE_ITEMS.filter((item) => item.id !== "resume");

    expect(issueMessages(navigationWith(itemsWithoutResume))).toContain(
      '"resume" must appear exactly once (found 0)',
    );
  });

  it("names a duplicated item", () => {
    const itemsWithDuplicate = [...COMPLETE_ITEMS, { id: "projects", label: "Projects again" }];

    expect(issueMessages(navigationWith(itemsWithDuplicate))).toContain(
      '"projects" must appear exactly once (found 2)',
    );
  });

  it("rejects an item that tries to set its own destination", () => {
    const itemsWithWrongRoute = COMPLETE_ITEMS.map((item) =>
      item.id === "projects" ? { ...item, href: "/writing" } : item,
    );

    expect(navigationCopySchema.safeParse(navigationWith(itemsWithWrongRoute)).success).toBe(false);
  });

  it("rejects an unknown item id", () => {
    const itemsWithUnknownId = [...COMPLETE_ITEMS, { id: "blog", label: "Blog" }];

    expect(navigationCopySchema.safeParse(navigationWith(itemsWithUnknownId)).success).toBe(false);
  });

  it.each(["https://example.com/contact", "contact", "//example.com/contact", "/contact/../admin"])(
    "rejects the non-internal contact destination %j",
    (href) => {
      expect(navigationCopySchema.safeParse(navigationWith(COMPLETE_ITEMS, href)).success).toBe(
        false,
      );
    },
  );
});

describe("claim-bearing records", () => {
  const verifiedMetric = {
    id: "passing-tests",
    icon: "tests",
    value: "230",
    label: "Passing tests",
    claimStatus: "verified",
  };

  it("requires public or private evidence for a verified metric", () => {
    const result = metricsSchema.safeParse({ metrics: [verifiedMetric] });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(
      "verified needs an evidenceUrl (public) or an evidenceNote (private)",
    );
  });

  it("accepts a verified metric whose evidence is private", () => {
    const metric = { ...verifiedMetric, evidenceNote: "Internal CI report, available on request" };

    expect(metricsSchema.safeParse({ metrics: [metric] }).success).toBe(true);
  });

  it("accepts a verified metric with an https evidence link", () => {
    const metric = { ...verifiedMetric, evidenceUrl: "https://github.com/example/actions/runs/1" };

    expect(metricsSchema.safeParse({ metrics: [metric] }).success).toBe(true);
  });

  it("rejects an evidence link that is not https", () => {
    const metric = { ...verifiedMetric, evidenceUrl: "javascript:alert(1)" };

    expect(metricsSchema.safeParse({ metrics: [metric] }).success).toBe(false);
  });

  it("rejects more metrics than the layout holds", () => {
    const metrics = ["a", "b", "c", "d", "e"].map((id) => ({
      ...verifiedMetric,
      id,
      claimStatus: "reported",
    }));

    expect(metricsSchema.safeParse({ metrics }).success).toBe(false);
  });

  function projectWith(overrides: object) {
    return {
      slug: "response-lab",
      name: "ResponseLab",
      summary: "An API response stress lab.",
      status: "planned",
      technologies: ["TypeScript"],
      categories: ["testing"],
      claimStatus: "reported",
      ...overrides,
    };
  }

  const CATEGORIES = [{ id: "testing", label: "Testing" }];

  function projectIssues(
    projects: object[],
    categories: object[] = CATEGORIES,
    overview: string[] = [],
  ) {
    const result = projectsSchema.safeParse({ categories, overview, projects });
    return result.success
      ? []
      : result.error.issues.map((issue) => ({ path: issue.path, message: issue.message }));
  }

  it("accepts a valid project list", () => {
    expect(projectIssues([projectWith({ isFeatured: true })])).toEqual([]);
  });

  it("requires exactly one featured project", () => {
    expect(projectIssues([projectWith({})])).toContainEqual({
      path: ["projects"],
      message: "exactly one project must have isFeatured: true (found 0)",
    });
    expect(
      projectIssues([
        projectWith({ isFeatured: true }),
        projectWith({ slug: "other", isFeatured: true }),
      ]),
    ).toContainEqual({
      path: ["projects"],
      message: "exactly one project must have isFeatured: true (found 2)",
    });
  });

  describe("overview selection", () => {
    const projects = [
      projectWith({ slug: "featured", isFeatured: true }),
      projectWith({ slug: "second" }),
      projectWith({ slug: "third" }),
      projectWith({ slug: "fourth" }),
    ];

    it.each([[[]], [["third"]], [["fourth", "second"]]])(
      "accepts %j, however many projects the catalog has",
      (overview) => {
        expect(projectIssues(projects, CATEGORIES, overview)).toEqual([]);
      },
    );

    it.each([
      ["an unknown project", ["removed"], '"removed" is not a project slug'],
      [
        "the featured project",
        ["featured"],
        '"featured" is the featured project, which the overview already shows',
      ],
      ["a repeated project", ["second", "second"], "must not contain duplicates"],
      [
        "more projects than the layout holds",
        ["second", "third", "fourth"],
        "the overview layout has room for at most 2 supporting projects",
      ],
    ])("rejects %s", (_description, overview, message) => {
      const messages = projectIssues(projects, CATEGORIES, overview).map((issue) => issue.message);

      expect(messages).toContain(message);
    });
  });

  it("rejects a duplicate slug, which would make two projects share one page", () => {
    const issues = projectIssues([projectWith({ isFeatured: true }), projectWith({})]);

    expect(issues).toContainEqual({ path: ["projects"], message: 'duplicate slug "response-lab"' });
  });

  it("names an unknown category by its exact field", () => {
    const issues = projectIssues([projectWith({ isFeatured: true, categories: ["blockchain"] })]);

    expect(issues).toContainEqual({
      path: ["projects", 0, "categories", 0],
      message: 'unknown category "blockchain" (add it to categories first)',
    });
  });

  it("rejects duplicate category ids", () => {
    const issues = projectIssues(
      [projectWith({ isFeatured: true })],
      [...CATEGORIES, { id: "testing", label: "Testing again" }],
    );

    expect(issues).toContainEqual({ path: ["categories"], message: 'duplicate id "testing"' });
  });

  it.each(["http://github.com/example", "mailto:me@example.com", "javascript:alert(1)"])(
    "rejects the repository destination %j",
    (repositoryUrl) => {
      expect(projectIssues([projectWith({ isFeatured: true, repositoryUrl })])).not.toEqual([]);
    },
  );

  it("treats media and architecture as optional, but validates them when present", () => {
    expect(projectIssues([projectWith({ isFeatured: true })])).toEqual([]);

    const oneStage = { caption: "Data flow", stages: [{ name: "Input", description: "Reads" }] };
    expect(projectIssues([projectWith({ isFeatured: true, architecture: oneStage })])).not.toEqual(
      [],
    );
  });

  it("rejects duplicate technologies, which are used as list keys", () => {
    const project = projectWith({ isFeatured: true, technologies: ["Rust", "Rust"] });

    expect(projectIssues([project])).not.toEqual([]);
  });
});

describe("profileSchema portrait", () => {
  function profileWithPortrait(src: string) {
    return {
      name: "Jane Doe",
      professionalTitle: "Software Engineer",
      headline: "I build reliable software.",
      introduction: "Full-stack engineer.",
      availability: { isOpenToOpportunities: true, label: "Open to opportunities" },
      portrait: { src, alt: "Jane Doe" },
      engineeringPhilosophy: "Understand before building.",
    };
  }

  it.each(["/images/portrait.jpg", "[PLACEHOLDER: /images/portrait.jpg]"])("accepts %j", (src) => {
    expect(profileSchema.safeParse(profileWithPortrait(src)).success).toBe(true);
  });

  it.each(["https://example.com/portrait.jpg", "images/portrait.jpg", "/images/../secret.jpg"])(
    "rejects %j, which is not a path inside public/",
    (src) => {
      expect(profileSchema.safeParse(profileWithPortrait(src)).success).toBe(false);
    },
  );
});

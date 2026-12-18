import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { formatPeriod, formatYearMonth } from "@/lib/content/dates";
import {
  checkResumeFile,
  chooseDefaultCategory,
  CONTENT_FILES,
  getEngineeringPractices,
  getLogoCredits,
  getOverviewSkills,
  getSkillCategories,
  getSkillGroups,
  getTechnologies,
  readContentFile,
} from "@/lib/content/loadContent";
import { ContentError } from "@/lib/content/parseContent";
import { findContentReferenceErrors } from "@/lib/content/releaseChecks";
import {
  engineeringPracticesSchema,
  experienceSchema,
  profileSchema,
  qualificationsSchema,
  skillsSchema,
} from "@/lib/content/schemas";

// The shared professional records behind the overview, the résumé and the contact page.

function positionWith(overrides: object) {
  return {
    id: "current-position",
    role: "Software Engineer II",
    organization: "Example Co",
    start: "2022-03",
    end: "present",
    summary: "Built developer tools.",
    ...overrides,
  };
}

function experienceIssues(positions: object[], overview: string[] = ["current-position"]) {
  const result = experienceSchema.safeParse({ overview, positions });
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe("experienceSchema", () => {
  it("accepts real months, present, placeholders and optional résumé details", () => {
    expect(
      experienceIssues([
        positionWith({
          location: "Remote",
          description: "Owned the CI pipeline.",
          achievements: ["Cut build time."],
          technologies: ["Rust"],
        }),
        positionWith({ id: "earlier", start: "2019-01", end: "2022-02" }),
        positionWith({
          id: "unknown",
          start: "[PLACEHOLDER: Start Date]",
          end: "[PLACEHOLDER: End Date]",
        }),
      ]),
    ).toEqual([]);
  });

  it("rejects an end before the start", () => {
    expect(experienceIssues([positionWith({ start: "2022-03", end: "2021-12" })])).toContain(
      "must not be before start",
    );
  });

  it.each(["March 2022", "2022-13", "2022", "03/2022"])("rejects the month %j", (start) => {
    expect(experienceIssues([positionWith({ start })])).not.toEqual([]);
  });

  it("rejects duplicate position ids", () => {
    expect(experienceIssues([positionWith({}), positionWith({})])).toContain(
      'duplicate id "current-position"',
    );
  });

  it("keeps a long history valid with a short overview selection, in any order", () => {
    const positions = ["fourth", "third", "second", "first"].map((id) => positionWith({ id }));

    expect(experienceIssues(positions, ["fourth"])).toEqual([]);
    expect(experienceIssues(positions, ["second", "fourth"])).toEqual([]);
  });

  it.each([
    ["an unknown position", ["removed"], '"removed" is not a position id'],
    ["a repeated position", ["earlier", "earlier"], "must not contain duplicates"],
    [
      "more positions than the layout holds",
      ["current-position", "earlier", "first"],
      "the overview layout has room for at most 2 positions",
    ],
  ])("rejects %s in the overview selection", (_description, overview, message) => {
    const positions = ["current-position", "earlier", "first"].map((id) => positionWith({ id }));

    expect(experienceIssues(positions, overview)).toContain(message);
  });

  it("requires at least one position in the overview selection", () => {
    expect(experienceIssues([positionWith({})], [])).not.toEqual([]);
  });
});

describe("skillsSchema", () => {
  function skillIssues(content: object) {
    const result = skillsSchema.safeParse(content);
    return result.success ? [] : result.error.issues.map((issue) => issue.message);
  }

  const languages = { id: "languages", label: "Languages", icon: "code-xml", skills: ["Rust"] };
  const web = { id: "web", label: "Web", icon: "monitor", skills: ["Next.js", "React"] };
  const coreStack = { id: "core-stack", label: "Core stack", icon: "layers", skills: ["Rust"] };

  it("accepts groups, a Core stack and an overview selection drawn from them", () => {
    expect(
      skillIssues({
        defaultCategory: "core-stack",
        coreStack,
        groups: [languages, web],
        overview: ["Rust"],
      }),
    ).toEqual([]);
  });

  it("rejects a skill defined twice, even with different capitals or spacing", () => {
    const issues = skillIssues({
      defaultCategory: "languages",
      groups: [languages, { ...web, skills: ["Rust", "NEXT.JS", "next.js"] }],
      overview: ["Rust"],
    });

    expect(issues).toContain('"Rust" appears in more than one group');
    expect(issues).toContain('"next.js" appears in more than one group (also as "NEXT.JS")');
  });

  it("rejects overview and Core stack references to skills in no group", () => {
    const issues = skillIssues({
      defaultCategory: "core-stack",
      coreStack: { ...coreStack, skills: ["Go"] },
      groups: [languages],
      overview: ["Kotlin"],
    });

    expect(issues).toContain('"Go" is not in any group (add it to a group first)');
    expect(issues).toContain('"Kotlin" is not in any group (add it to a group first)');
  });

  it("rejects duplicate category ids, including the Core stack's", () => {
    const issues = skillIssues({
      defaultCategory: "languages",
      coreStack: { ...coreStack, id: "languages" },
      groups: [languages],
      overview: ["Rust"],
    });
    expect(issues).toContain('duplicate id "languages"');
  });

  it("rejects an unknown default category", () => {
    expect(
      skillIssues({ defaultCategory: "databases", groups: [languages], overview: ["Rust"] }),
    ).toContain('"databases" is not a category id (use one of: languages)');
  });

  it("rejects an unknown category icon and a missing category label", () => {
    const issues = skillIssues({
      defaultCategory: "languages",
      groups: [{ ...languages, icon: "kubernetes-logo", label: " " }],
      overview: ["Rust"],
    });

    expect(issues).toContain("must be one of the icon names listed in docs/OWNER_CONTENT_GUIDE.md");
    expect(issues).toContain("must not be empty");
  });

  it("keeps logos and icons to skills in the groups", () => {
    const issues = skillIssues({
      defaultCategory: "languages",
      groups: [languages],
      overview: ["Rust"],
      icons: { "Code Reviews": "list-checks" },
    });
    expect(issues).toContain(
      '"Code Reviews" is not in any group (icons are keyed by the exact skill name)',
    );
  });
});

describe("engineeringPracticesSchema", () => {
  function practiceIssues(content: object) {
    const result = engineeringPracticesSchema.safeParse(content);
    return result.success ? [] : result.error.issues.map((issue) => issue.message);
  }

  const practice = {
    id: "unit-testing",
    title: "Unit testing",
    icon: "list-checks",
    description: "Synthetic description.",
    tags: ["Integration testing", "Automated testing"],
  };
  const otherPractices = [
    { id: "api-design", title: "API design" },
    { id: "code-review", title: "Code review", description: "Reviewed synthetic code daily." },
    { id: "pairing", title: "Pairing", description: "Paired on synthetic features." },
  ];
  const category = {
    id: "quality",
    label: "Quality",
    icon: "shield-check",
    practices: [practice, ...otherPractices],
  };
  // One category topic that presents each practice once, three groups.
  const categoryTopic = {
    id: "quality",
    label: "Quality",
    name: "Quality",
    category: "quality",
    groups: [
      { practices: ["unit-testing"], illustration: "focus", icon: "shield-check" },
      { practices: ["api-design"], illustration: "trace" },
      { practices: ["code-review", "pairing"], illustration: "chart" },
    ],
  };
  // A curated topic: its own titles, and passages of the records' descriptions.
  const curatedTopic = {
    id: "highlights",
    label: "Highlights",
    name: "Highlights",
    groups: [
      {
        practices: ["unit-testing"],
        title: "Testing",
        summary: "synthetic description",
        illustration: "switch",
      },
      { practices: ["code-review", "api-design"], title: "Reviews", illustration: "layers" },
      {
        practices: ["pairing"],
        title: "Pairing",
        summary: "Paired on synthetic features",
        illustration: "window",
      },
    ],
  };

  /** Valid content, with any top-level field replaced. */
  function practicesContent(overrides: object = {}) {
    return {
      categories: [category],
      defaultTopic: "quality",
      topics: [categoryTopic],
      ...overrides,
    };
  }

  /** Valid content whose only topic has its first group replaced. */
  function withFirstGroup(group: object, topic: object = categoryTopic) {
    const base = topic as typeof categoryTopic;
    return practicesContent({
      topics: [{ ...base, groups: [group, ...base.groups.slice(1)] }],
      defaultTopic: base.id,
    });
  }

  it("accepts practices with or without a description, icon and tags, and empty categories", () => {
    expect(
      practiceIssues(
        practicesContent({
          categories: [category, { id: "planned", label: "Planned", icon: "timer", practices: [] }],
          topics: [curatedTopic, categoryTopic],
        }),
      ),
    ).toEqual([]);
  });

  it("rejects duplicate category, practice and topic ids and an unknown default topic", () => {
    const issues = practiceIssues(
      practicesContent({
        categories: [category, { ...category }],
        topics: [categoryTopic, { ...categoryTopic }],
        defaultTopic: "delivery",
      }),
    );

    expect(issues).toContain('duplicate id "quality"');
    expect(issues).toContain('duplicate practice id "unit-testing"');
    expect(issues).toContain('duplicate topic id "quality"');
    expect(issues).toContain('"delivery" is not a topic id (use one of: quality, quality)');
  });

  it("rejects a tag that repeats its title or another tag, whatever the capitals", () => {
    const issues = practiceIssues(
      practicesContent({
        categories: [
          {
            ...category,
            practices: [
              { ...practice, tags: ["unit  Testing", "Mocks", "mocks"] },
              ...otherPractices,
            ],
          },
        ],
      }),
    );

    expect(issues).toContain('"unit  Testing" repeats the practice\'s own title');
    expect(issues).toContain('"mocks" appears more than once in this practice');
  });

  it.each([
    ["an empty title", { title: "" }, "must not be empty"],
    ["an empty description", { description: "  " }, "must not be empty"],
    ["an empty tag list", { tags: [] }, "Too small"],
    ["an unknown key", { summary: "Text" }, 'Unrecognized key: "summary"'],
    [
      "an unknown icon",
      { icon: "star" },
      "must be one of the icon names listed in docs/OWNER_CONTENT_GUIDE.md",
    ],
  ])("rejects a practice with %s", (_description, overrides, message) => {
    const issues = practiceIssues(
      practicesContent({
        categories: [
          { ...category, practices: [{ ...practice, ...overrides }, ...otherPractices] },
        ],
      }),
    );
    expect(issues.some((issue) => issue.includes(message))).toBe(true);
  });

  it("requires every practice in exactly one category topic, from its own category", () => {
    const missing = practiceIssues(
      practicesContent({
        topics: [
          {
            ...categoryTopic,
            groups: [categoryTopic.groups[0], categoryTopic.groups[1], categoryTopic.groups[1]],
          },
        ],
      }),
    );
    expect(missing).toContain('practice "code-review" is not in any category topic');
    expect(missing).toContain('practice "api-design" appears in more than one group of this topic');

    const twice = practiceIssues(
      practicesContent({ topics: [categoryTopic, { ...categoryTopic, id: "again" }] }),
    );
    expect(twice).toContain(
      'practice "unit-testing" is in 2 category topics (it must be in exactly one)',
    );

    const elsewhere = practiceIssues(
      practicesContent({
        categories: [
          { ...category, practices: [practice, otherPractices[0]] },
          { id: "team", label: "Team", icon: "users", practices: [otherPractices[1]] },
        ],
      }),
    );
    expect(elsewhere).toContain('"code-review" belongs to the "team" category, not "quality"');
  });

  it.each([
    [
      "an unknown practice",
      { practices: ["unit-testing", "unknown"], illustration: "trace" },
      '"unknown" is not a practice id',
    ],
    [
      "a practice listed twice",
      { practices: ["unit-testing", "unit-testing"], illustration: "trace" },
      '"unit-testing" is listed twice',
    ],
    [
      "a framing drawing without an icon",
      { practices: ["unit-testing"], illustration: "orbit" },
      'the "orbit" drawing frames an icon; add one',
    ],
    [
      "a complete drawing with an icon",
      { practices: ["unit-testing"], illustration: "chart", icon: "bug" },
      'the "chart" drawing has no icon; remove it',
    ],
    [
      "its own title",
      { practices: ["unit-testing"], title: "Testing", illustration: "trace" },
      "a category topic shows the practices' own wording; remove title",
    ],
    [
      "its own summary",
      { practices: ["unit-testing"], summary: "Synthetic description", illustration: "trace" },
      "a category topic shows the practices' own wording; remove summary",
    ],
  ])("rejects a category topic's group with %s", (_description, group, message) => {
    expect(practiceIssues(withFirstGroup(group))).toContain(message);
  });

  it("rejects a group whose terms would repeat, whatever the capitals", () => {
    const issues = practiceIssues(
      practicesContent({
        categories: [
          { ...category, practices: [{ ...practice, tags: ["API design"] }, ...otherPractices] },
        ],
        topics: [
          {
            ...categoryTopic,
            groups: [
              { practices: ["unit-testing", "api-design"], illustration: "trace" },
              { practices: ["code-review"], illustration: "trace" },
              categoryTopic.groups[2],
            ],
          },
        ],
      }),
    );
    expect(issues).toContain('"api design" would be shown twice in this group');
  });

  it.each([
    [
      "no title",
      { practices: ["unit-testing"], illustration: "switch" },
      "a curated topic's group needs a title",
    ],
    [
      "a summary that is not a passage of the records",
      {
        practices: ["unit-testing"],
        title: "Testing",
        summary: "Led everything.",
        illustration: "switch",
      },
      "must be a passage of one of these practices' descriptions",
    ],
    [
      "nothing to summarise",
      { practices: ["api-design"], title: "APIs", illustration: "switch" },
      "none of these practices has a description to show",
    ],
  ])("rejects a curated topic's group with %s", (_description, group, message) => {
    const issues = practiceIssues(
      practicesContent({
        topics: [
          categoryTopic,
          { ...curatedTopic, groups: [group, ...curatedTopic.groups.slice(1)] },
        ],
      }),
    );
    expect(issues).toContain(message);
  });

  it("rejects an unknown category, a group count other than three and a name without its label", () => {
    const issues = practiceIssues(
      practicesContent({
        topics: [
          categoryTopic,
          { ...curatedTopic, category: "unknown" },
          { ...curatedTopic, id: "short", groups: curatedTopic.groups.slice(0, 2) },
          { ...curatedTopic, id: "team", label: "Team", name: "Collaboration" },
        ],
      }),
    );

    expect(issues).toContain('"unknown" is not a category id');
    expect(issues).toContain("must have exactly 3 groups");
    expect(issues).toContain('"Collaboration" must contain the button label "Team"');
  });
});

describe("résumé categories and topics", () => {
  it("chooses the preferred default category, or the first one when it is not shown", () => {
    const categories = [{ id: "architecture" }, { id: "frontend-ui" }];

    expect(chooseDefaultCategory(categories, "frontend-ui")).toBe("frontend-ui");
    expect(chooseDefaultCategory(categories, "planned")).toBe("architecture");
  });

  it("starts each of the owner's cards on one of its own categories or topics, none empty", () => {
    const skills = getSkillCategories();
    expect(skills.categories.map((category) => category.id)).toContain(skills.defaultCategoryId);
    const practices = getEngineeringPractices();
    expect(practices.topics.map((topic) => topic.id)).toContain(practices.defaultTopicId);
    for (const category of practices.categories) {
      expect(category.practices).not.toEqual([]);
    }
  });

  it("presents every one of the owner's practice records in exactly one category topic", () => {
    const content = readContentFile(CONTENT_FILES.engineeringPractices);
    const recordIds = content.categories.flatMap((category) =>
      category.practices.map((practice) => practice.id),
    );
    const presentedIds = content.topics
      .filter((topic) => topic.category !== undefined)
      .flatMap((topic) => topic.groups.flatMap((group) => group.practices));

    expect([...presentedIds].sort()).toEqual([...recordIds].sort());
    // Highlights only repeats records presented elsewhere.
    for (const topic of content.topics.filter((candidate) => candidate.category === undefined)) {
      for (const id of topic.groups.flatMap((group) => group.practices)) {
        expect(recordIds).toContain(id);
      }
    }
  });

  it("keeps every record's title, description and tags in its category topic", () => {
    const content = readContentFile(CONTENT_FILES.engineeringPractices);
    const { topics } = getEngineeringPractices();
    for (const category of content.categories) {
      const topic = topics.find(
        (candidate) =>
          content.topics.find((source) => source.id === candidate.id)?.category === category.id,
      );
      const shownText = (topic?.groups ?? [])
        .flatMap((group) => [group.title, group.summary ?? "", ...group.terms])
        .join("\n");
      for (const record of category.practices) {
        expect(shownText).toContain(record.title);
        if (record.description) expect(shownText).toContain(record.description);
        for (const tag of record.tags ?? []) expect(shownText).toContain(tag);
      }
    }
  });
});

describe("qualificationsSchema", () => {
  it("accepts empty lists, so the sections can be left out", () => {
    expect(qualificationsSchema.safeParse({ education: [], certifications: [] }).success).toBe(
      true,
    );
  });

  it.each([
    ["an http credential page", { credentialUrl: "http://example.com/verify" }],
    ["a javascript: credential page", { credentialUrl: "javascript:alert(1)" }],
    ["a malformed date", { issued: "June 2025" }],
  ])("rejects %s", (_description, overrides) => {
    const certification = { id: "cert", name: "Certification", issuer: "Issuer", ...overrides };

    expect(
      qualificationsSchema.safeParse({ education: [], certifications: [certification] }).success,
    ).toBe(false);
  });
});

describe("résumé PDF", () => {
  const PROFILE = {
    name: "Jane Doe",
    professionalTitle: "Software Engineer",
    headline: "I build reliable software.",
    introduction: "Full-stack engineer.",
    availability: { isOpenToOpportunities: true, label: "Open to opportunities" },
    portrait: { src: "[PLACEHOLDER: /images/portrait.jpg]", alt: "Jane Doe" },
    engineeringPhilosophy: "Understand before building.",
  };

  it("is optional, and accepts a kebab-case PDF in public/resume/", () => {
    expect(profileSchema.safeParse(PROFILE).success).toBe(true);
    expect(
      profileSchema.safeParse({ ...PROFILE, resumeFile: "/resume/jane-doe-resume.pdf" }).success,
    ).toBe(true);
  });

  it.each([
    "/resume/../secrets.pdf",
    "/resume/resume.docx",
    "/documents/resume.pdf",
    "https://example.com/resume.pdf",
    "C:/Users/me/resume.pdf",
    "/resume/My Resume.pdf",
    "//example.com/resume/resume.pdf",
  ])("rejects the résumé path %j", (resumeFile) => {
    expect(profileSchema.safeParse({ ...PROFILE, resumeFile }).success).toBe(false);
  });

  it("shows no download when none is configured, and names a configured file that is missing", () => {
    expect(checkResumeFile(undefined)).toBeNull();
    expect(() => checkResumeFile("/resume/vitest-missing-file.pdf")).toThrow(ContentError);
    expect(() => checkResumeFile("/resume/vitest-missing-file.pdf")).toThrow(
      'resumeFile "/resume/vitest-missing-file.pdf" is not in public/',
    );
  });
});

// Temporary files in public/resume/, removed afterwards (with any folder this test created).
describe("résumé file checks against real files", () => {
  const publicDirectory = path.join(process.cwd(), "public");
  const resumeDirectory = path.join(publicDirectory, "resume");
  const createdPublic = !existsSync(publicDirectory);
  const createdResume = !existsSync(resumeDirectory);
  const fixture = (name: string) => path.join(resumeDirectory, name);
  const FIXTURES = [
    "vitest-fixture-valid.pdf",
    "vitest-fixture-disguised.pdf",
    "vitest-fixture-folder.pdf",
  ];

  beforeAll(() => {
    mkdirSync(resumeDirectory, { recursive: true });
    writeFileSync(
      fixture("vitest-fixture-valid.pdf"),
      "%PDF-1.4\n% synthetic test fixture\n%%EOF\n",
    );
    writeFileSync(fixture("vitest-fixture-disguised.pdf"), "<html>not a PDF</html>\n");
    mkdirSync(fixture("vitest-fixture-folder.pdf"));
  });

  afterAll(() => {
    for (const name of FIXTURES) rmSync(fixture(name), { recursive: true, force: true });
    if (createdResume) rmSync(resumeDirectory, { recursive: true, force: true });
    if (createdPublic) rmSync(publicDirectory, { recursive: true, force: true });
  });

  it("accepts a regular file that starts with the PDF signature", () => {
    expect(checkResumeFile("/resume/vitest-fixture-valid.pdf")).toBe(
      "/resume/vitest-fixture-valid.pdf",
    );
  });

  it("rejects another kind of file renamed to .pdf", () => {
    expect(() => checkResumeFile("/resume/vitest-fixture-disguised.pdf")).toThrow(
      "is not a PDF file (it does not start with %PDF-)",
    );
  });

  it("rejects a folder whose name ends in .pdf", () => {
    expect(() => checkResumeFile("/resume/vitest-fixture-folder.pdf")).toThrow("is not in public/");
  });
});

describe("dates", () => {
  it("formats months and periods, and leaves other text alone", () => {
    expect(formatYearMonth("2022-03", "en-US")).toBe("Mar 2022");
    expect(formatYearMonth("2020", "en-US")).toBe("2020");
    expect(formatYearMonth("Start Date", "en-US")).toBe("Start Date");
    expect(formatPeriod("2022-03", "present", { present: "Present", locale: "en-US" })).toBe(
      "Mar 2022 – Present",
    );
  });
});

describe("shared professional content", () => {
  it("has no broken references, including the optional résumé PDF", () => {
    expect(findContentReferenceErrors()).toEqual([]);
  });

  it("gives the overview a selection of the same skills the résumé lists", () => {
    const allSkills = getSkillGroups().flatMap((group) => group.skills.map((skill) => skill.name));

    for (const skill of getTechnologies()) expect(allSkills).toContain(skill);
  });
});

describe("technology logo notices", () => {
  const resumeSkills = getSkillGroups().flatMap((group) => group.skills);
  const notices = readFileSync(
    path.join(process.cwd(), "public", "images", "technologies", "LICENSES.txt"),
    "utf8",
  );

  // Every logo file the site shows must have its license text and notices beside
  // it (MIT and CC BY ask for them with each copy), and the credits must say where.
  it("lists every configured logo in public/images/technologies/LICENSES.txt", () => {
    const logos = resumeSkills.flatMap((skill) =>
      skill.kind === "logo" && skill.logoSrc ? [path.basename(skill.logoSrc)] : [],
    );
    if (logos.length === 0) return;

    for (const logo of logos) expect(notices, logo).toContain(logo);
    expect(getLogoCredits().join(" ")).toContain("/images/technologies/LICENSES.txt");
  });

  // The neutral icons are Lucide drawings: ISC asks for its notice with each copy.
  it("carries the Lucide license for the neutral icons", () => {
    if (!resumeSkills.some((skill) => skill.kind === "icon")) return;

    expect(notices).toContain("icons/*.svg");
    expect(notices).toContain("Copyright (c) 2026 Lucide Icons and Contributors");
    expect(getLogoCredits().join(" ")).toContain("Lucide");
  });
});

describe("technology visuals in the owner's skills (FINAL_REFINEMENT_01)", () => {
  const resumeSkills = getSkillGroups().flatMap((group) => group.skills);

  it("gives every skill on the résumé and the overview a logo or a neutral icon", () => {
    const withoutVisual = [...resumeSkills, ...getOverviewSkills()]
      .filter((skill) => skill.logoSrc === null)
      .map((skill) => skill.name);
    // A new skill needs a logo (logos) or a neutral icon (icons) in skills.yaml.
    expect(withoutVisual).toEqual([]);
  });

  it("uses the same visual for an overview skill as on the résumé", () => {
    const resumeVisuals = new Map(resumeSkills.map((skill) => [skill.name, skill]));
    for (const skill of getOverviewSkills()) expect(resumeVisuals.get(skill.name)).toEqual(skill);
  });

  // Their owners allow these logos without written permission only as a link to
  // the project's home page (LF Projects and OpenJS Foundation trademark policies),
  // and the Python logo only with its ™ (PSF trademark policy).
  it.each([
    ["React", "https://react.dev"],
    ["GraphQL", "https://graphql.org"],
    ["Node.js", "https://nodejs.org"],
    ["Jest", "https://jestjs.io"],
    ["Webpack", "https://webpack.js.org"],
    ["Express.js", "https://expressjs.com"],
    ["Kubernetes", "https://kubernetes.io"],
  ])("links the %s logo, when it is shown, to %s", (name, homePage) => {
    const skill = resumeSkills.find((candidate) => candidate.name === name);
    if (skill?.kind === "logo") expect(skill.link).toBe(homePage);
  });

  it("shows the Python logo, when it is shown, with its ™", () => {
    const python = resumeSkills.find((skill) => skill.name === "Python");
    if (python?.kind === "logo") expect(python.symbol).toBe("™");
  });

  // Neutral icons must never pass for a brand's logo: one stroke color, the
  // $textSecondary token, and no fills of their own.
  it("draws every neutral icon in the $textSecondary token only", () => {
    const tokens = readFileSync(path.join(process.cwd(), "src", "styles", "_vars.scss"), "utf8");
    const textSecondary = /^\$textSecondary:\s*(#[0-9a-f]+);/im.exec(tokens)?.[1]?.toLowerCase();
    expect(textSecondary).toBeDefined();

    for (const skill of resumeSkills.filter((candidate) => candidate.kind === "icon")) {
      const svg = readFileSync(path.join(process.cwd(), "public", skill.logoSrc ?? ""), "utf8");
      const colors = [...svg.matchAll(/(?:stroke|fill)="([^"]+)"/g)].map(([, color]) =>
        color?.toLowerCase(),
      );
      expect(new Set(colors), skill.name).toEqual(new Set(["none", textSecondary]));
    }
  });
});

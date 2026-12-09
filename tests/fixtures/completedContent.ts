import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { parse, stringify } from "yaml";
import type { z } from "zod";

import { formatContentForDisplay } from "@/lib/content/placeholders";
import type {
  articlesSchema,
  demosSchema,
  experienceSchema,
  metricsSchema,
  profileSchema,
  projectsSchema,
  qualificationsSchema,
  skillsSchema,
  socialsSchema,
} from "@/lib/content/schemas";

// Synthetic, finished content for tests. It is NOT the owner's information, and
// it is only ever written to a temporary folder, never to content/ or public/.
//
// A test calls createCompletedContent(), changes only what its scenario is
// about (a missing portrait, a draft article), and writes the result with
// writeContent(). The tests therefore never depend on what content/ says today.

const REPOSITORY_ROOT = process.cwd();

export interface TestContent {
  profile: z.input<typeof profileSchema>;
  socials: z.input<typeof socialsSchema>;
  metrics: z.input<typeof metricsSchema>;
  skills: z.input<typeof skillsSchema>;
  experience: z.input<typeof experienceSchema>;
  projects: z.input<typeof projectsSchema>;
  demos: z.input<typeof demosSchema>;
  articles: z.input<typeof articlesSchema>;
  qualifications: z.input<typeof qualificationsSchema>;
  /** Markdown and public files, by path from the project root. */
  files: Record<string, string>;
}

/** A private note. It must never appear on a page or in the export. */
export const PRIVATE_EVIDENCE_NOTE = "SYNTHETIC-PRIVATE-NOTE kept in an internal report";

const CASE_STUDY = [
  "## Problem",
  "Synthetic case study text for tests.",
  "## Results",
  "Values are written as `API_KEY=[REDACTED]`.",
].join("\n\n");

// Includes the bracketed technical text that must never count as a placeholder.
const ARTICLE = [
  "## Investigation",
  "Synthetic article text. The log said [REDACTED] and items[0],\nand a note [split across\ntwo lines] is ordinary text.",
  "## Correction",
  `\`\`\`rust\nlet ranges = [\n    (0, 4),\n    (4, 8),\n];\nlet line = "${"x".repeat(400)}";\n\`\`\``,
  "## Lessons learned",
  "More synthetic article text.",
].join("\n\n");

/** Skill name → logo file name, for the synthetic logos below. */
export const SYNTHETIC_LOGOS = [
  ["TypeScript", "typescript"],
  ["React", "react"],
  ["Next.js", "nextdotjs"],
  ["Python", "python"],
  ["Node.js", "nodedotjs"],
  ["PostgreSQL", "postgresql"],
  ["Rust", "rust"],
  ["Docker", "docker"],
] as const;

/**
 * A synthetic stand-in for a technology logo: a plain, static SVG shape. Tests
 * never need the real brand artwork; it is added only for screenshot reviews.
 */
export function createSyntheticLogo(index: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="${6 + index}" fill="#4a90d9"/></svg>`;
}

export function createCompletedContent(): TestContent {
  return {
    profile: {
      name: "Alex Example",
      professionalTitle: "Example Software Engineer",
      // Contains "experience", like a real headline may: the Experience card
      // must still be found by its exact name.
      headline: "I turn engineering experience into dependable tools.",
      headlineHighlight: "dependable",
      introduction: "Synthetic introduction for tests: focused on reliable, well-tested software.",
      availability: { isOpenToOpportunities: false, label: "Not currently looking" },
      portrait: { src: "/images/synthetic-portrait.svg", alt: "Synthetic test portrait" },
      engineeringPhilosophy: "Synthetic philosophy: understand the problem, then keep it simple.",
      resumeFile: "/resume/synthetic-resume.pdf",
    },
    socials: {
      links: [
        { id: "github", label: "GitHub", href: "https://github.com/example" },
        { id: "email", label: "Email", href: "mailto:alex@example.com" },
      ],
    },
    // The tallest case for the overview: an evidence link in both rows of metrics.
    metrics: {
      metrics: [
        {
          id: "passing-tests",
          icon: "tests",
          value: "230",
          label: "Passing tests",
          project: "signal-kit",
          claimStatus: "verified",
          evidenceNote: PRIVATE_EVIDENCE_NOTE,
        },
        {
          id: "coverage",
          icon: "coverage",
          value: "91%",
          label: "Test coverage",
          claimStatus: "verified",
          evidenceUrl: "https://example.com/coverage",
        },
        {
          id: "latency",
          icon: "speed",
          value: "< 50 ms",
          label: "Latency (p95)",
          claimStatus: "verified",
          evidenceUrl: "https://example.com/latency",
        },
        {
          id: "generated-cases",
          icon: "scale",
          value: "10,000",
          label: "Property test cases",
          claimStatus: "reported",
        },
      ],
    },
    // Representative technologies for testing the logo treatment. They are test
    // examples, not anyone's skills. Playwright has no logo: the text-only fallback.
    skills: {
      groups: [
        { id: "languages", label: "Languages", skills: ["Rust", "TypeScript", "Python"] },
        { id: "web", label: "Web", skills: ["React", "Next.js", "Node.js"] },
        { id: "platform", label: "Platform", skills: ["PostgreSQL", "Docker"] },
        { id: "quality", label: "Quality", skills: ["Playwright"] },
      ],
      overview: [
        "TypeScript",
        "React",
        "Next.js",
        "Python",
        "Node.js",
        "PostgreSQL",
        "Rust",
        "Docker",
        "Playwright",
      ],
      logos: Object.fromEntries(SYNTHETIC_LOGOS),
    },
    // Four positions and five projects: more than the overview selects.
    experience: {
      totalExperience: "8+ years",
      overview: ["staff-role", "senior-role"],
      positions: [
        {
          id: "staff-role",
          role: "Staff Engineer",
          organization: "Example One",
          start: "2023-01",
          end: "present",
          summary: "Leads the synthetic platform team.",
          description: "Synthetic responsibilities for tests.",
          achievements: ["Synthetic accomplishment."],
          technologies: ["Rust"],
        },
        {
          id: "senior-role",
          role: "Senior Engineer",
          organization: "Example Two",
          start: "2020-02",
          end: "2022-12",
          summary: "Built synthetic developer tools.",
        },
        {
          id: "engineer-role",
          role: "Platform Engineer",
          organization: "Example Three",
          start: "2018-03",
          end: "2020-01",
          summary: "Maintained synthetic services.",
        },
        {
          id: "first-role",
          role: "Associate Developer",
          organization: "Example Four",
          start: "2016-06",
          end: "2018-02",
          summary: "Shipped synthetic features.",
        },
      ],
    },
    projects: {
      categories: [
        { id: "tools", label: "Tools" },
        { id: "services", label: "Services" },
      ],
      overview: ["signal-kit-studio", "queue-lens"],
      projects: [
        // No illustration, unlike the featured project in content/ today.
        {
          slug: "signal-kit",
          name: "Signal Kit",
          summary: "A synthetic featured project for tests.",
          status: "completed",
          technologies: ["Rust", "TypeScript"],
          categories: ["tools"],
          isFeatured: true,
          claimStatus: "verified",
          evidenceNote: PRIVATE_EVIDENCE_NOTE,
        },
        // Its name contains the featured project's name, so tests must match names exactly.
        {
          slug: "signal-kit-studio",
          name: "Signal Kit Studio",
          icon: "workflow",
          summary: "A synthetic companion project for tests.",
          status: "inDevelopment",
          technologies: ["TypeScript"],
          categories: ["tools"],
          claimStatus: "reported",
        },
        {
          slug: "queue-lens",
          name: "Queue Lens",
          icon: "gauge",
          summary: "A synthetic monitoring project for tests.",
          status: "planned",
          technologies: ["TypeScript"],
          categories: ["services"],
          claimStatus: "reported",
        },
        {
          slug: "schema-notes",
          name: "Schema Notes",
          summary: "A synthetic project shown only in the catalog.",
          status: "completed",
          technologies: [],
          categories: ["services"],
          claimStatus: "reported",
        },
        {
          slug: "build-atlas",
          name: "Build Atlas",
          summary: "Another synthetic project shown only in the catalog.",
          status: "completed",
          technologies: ["Rust"],
          categories: ["tools"],
          claimStatus: "reported",
        },
      ],
    },
    demos: {
      demos: [
        {
          slug: "signal-kit-recording",
          project: "signal-kit",
          title: "Signal Kit recording",
          summary: "A synthetic recording for tests.",
          availability: "available",
          media: {
            type: "video",
            sources: ["/videos/synthetic-recording.webm"],
            poster: "/images/synthetic-poster.png",
            captions: {
              src: "/videos/synthetic-recording.vtt",
              language: "en",
              label: "English",
            },
            duration: "0:02",
            hasAudio: true,
          },
          walkthrough: ["Synthetic step one.", "Synthetic step two."],
          recordedOn: "2026-01-15",
        },
        {
          slug: "queue-lens-recording",
          project: "queue-lens",
          title: "Queue Lens recording",
          summary: "A synthetic planned recording for tests.",
          availability: "planned",
        },
      ],
    },
    articles: {
      topics: [{ id: "testing", label: "Testing" }],
      articles: [
        {
          slug: "synthetic-investigation",
          title: "A Synthetic Investigation",
          summary: "A synthetic article for tests.",
          topics: ["testing"],
          status: "published",
          publishedOn: "2026-01-20",
          isFeatured: true,
          project: "signal-kit",
        },
      ],
    },
    qualifications: { education: [], certifications: [] },
    files: {
      "content/case-studies/signal-kit.md": CASE_STUDY,
      "content/case-studies/signal-kit-studio.md": CASE_STUDY,
      "content/case-studies/queue-lens.md": CASE_STUDY,
      "content/case-studies/schema-notes.md": CASE_STUDY,
      "content/case-studies/build-atlas.md": CASE_STUDY,
      "content/articles/synthetic-investigation.md": ARTICLE,
      // As tall as a phone photograph, which must not stretch the overview.
      "public/images/synthetic-portrait.svg":
        '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1600"><rect width="900" height="1600" fill="#345"/></svg>',
      "public/images/synthetic-poster.png": "synthetic image bytes",
      "public/videos/synthetic-recording.webm": "synthetic video bytes",
      "public/videos/synthetic-recording.vtt":
        "WEBVTT\n\n00:00.000 --> 00:02.000\nSynthetic caption\n",
      "public/resume/synthetic-resume.pdf": "%PDF-1.4\n% synthetic test file\n%%EOF\n",
      ...Object.fromEntries(
        SYNTHETIC_LOGOS.map(([, logo], index) => [
          `public/images/technologies/${logo}.svg`,
          createSyntheticLogo(index),
        ]),
      ),
    },
  };
}

/**
 * The smallest supported launch: one project, one planned demonstration, one
 * metric, one published article, one position and no optional records.
 */
export function createFocusedLaunchContent(): TestContent {
  const content = createCompletedContent();
  content.projects.projects = content.projects.projects.slice(0, 1);
  content.projects.overview = [];
  content.demos.demos = [
    {
      slug: "signal-kit-recording",
      project: "signal-kit",
      title: "Signal Kit recording",
      summary: "A synthetic planned recording for tests.",
      availability: "planned",
    },
  ];
  content.metrics.metrics = content.metrics.metrics.slice(0, 1);
  content.experience.positions = content.experience.positions.slice(0, 1);
  content.experience.overview = ["staff-role"];
  content.socials.links = content.socials.links.slice(0, 1);
  delete content.profile.resumeFile;
  for (const file of Object.keys(content.files)) {
    const isExtraCaseStudy =
      file.startsWith("content/case-studies/") && !file.endsWith("/signal-kit.md");
    const isRemovedMedia =
      file.startsWith("public/") &&
      !file.endsWith("-portrait.svg") &&
      !file.startsWith("public/images/technologies/");
    if (isExtraCaseStudy || isRemovedMedia) delete content.files[file];
  }
  return content;
}

/**
 * Writes content/ and public/ into a temporary folder. The interface copy is the
 * repository's own, with any placeholder replaced by its description.
 */
export function writeContent(directory: string, { files, ...data }: TestContent) {
  if (path.resolve(directory) === REPOSITORY_ROOT) {
    throw new Error("Synthetic content must never be written to the repository");
  }
  const write = (filePath: string, contents: string) => {
    const target = path.join(directory, filePath);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, contents);
  };

  const copyDirectory = path.join(REPOSITORY_ROOT, "content", "copy");
  for (const name of readdirSync(copyDirectory)) {
    const copy: unknown = parse(readFileSync(path.join(copyDirectory, name), "utf8"));
    write(`content/copy/${name}`, stringify(formatContentForDisplay(copy)));
  }
  for (const [name, record] of Object.entries(data)) {
    write(`content/data/${name}.yaml`, stringify(record));
  }
  for (const [filePath, contents] of Object.entries(files)) write(filePath, contents);
}

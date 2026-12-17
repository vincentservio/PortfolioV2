import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { parse, stringify } from "yaml";
import type { z } from "zod";

import { formatContentForDisplay } from "@/lib/content/placeholders";
import type {
  articlesSchema,
  demosSchema,
  engineeringPracticesSchema,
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

/**
 * Real, playable synthetic media (REVAMP_05; tests/fixtures/media/README.md):
 * a silent 4-second recording (H.264 MP4 and VP8 WebM) with captions, a 3-frame animated GIF and its still
 * frame. Every frame says SYNTHETIC TEST or is a plain test shape; none of it is
 * a recording of a real project.
 */
const MEDIA_DIRECTORY = path.join(REPOSITORY_ROOT, "tests", "fixtures", "media");
const readMedia = (name: string) => readFileSync(path.join(MEDIA_DIRECTORY, name));

export interface TestContent {
  profile: z.input<typeof profileSchema>;
  socials: z.input<typeof socialsSchema>;
  metrics: z.input<typeof metricsSchema>;
  skills: z.input<typeof skillsSchema>;
  engineeringPractices: z.input<typeof engineeringPracticesSchema>;
  experience: z.input<typeof experienceSchema>;
  projects: z.input<typeof projectsSchema>;
  demos: z.input<typeof demosSchema>;
  articles: z.input<typeof articlesSchema>;
  qualifications: z.input<typeof qualificationsSchema>;
  /** Markdown and public files, by path from the project root. */
  /** Text files as strings; binary files, such as images, as bytes. */
  files: Record<string, string | Uint8Array>;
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

/**
 * A real 160 × 90 PNG (a dark slate frame with a blue band), so a configured
 * poster loads in the browser like a genuine image. It is plainly synthetic: it
 * shows no product and never ships (content is restored after scenario tests).
 */
const SYNTHETIC_POSTER_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAKAAAABaCAIAAACwpMoFAAAAsUlEQVR42u3aQQ0AIAwEwWqpBSzwQl3t4QYR/ZBmklVw873ItTW4MAFgARZgARZgARZgwAIswAIswAIswIAFWIAFWIAFWIAFGLAAC7AAC7AACzBgARZgARZgtYFPXQ0OMGABFmABFmABFmDAAizAAizAAizAgAVYgPUdsNeS050AC7AAC7AACzBgARZgARZgARZgwAIswAIswAIswAIMWIAFWIAFWIAFGLAAC7AAC7C6PWoltbP98u0xAAAAAElFTkSuQmCC",
  "base64",
);

/** Skill name → logo file name, for the synthetic logos below. */
export const SYNTHETIC_LOGOS = [
  ["TypeScript", "typescript"],
  ["React", "react"],
  ["Next.js", "nextdotjs"],
  ["Python", "python"],
  ["Node.js", "nodedotjs"],
  ["Rust", "rust"],
  ["Docker", "docker"],
] as const;

/** Skill name → neutral icon file name (public/images/technologies/icons/). */
export const SYNTHETIC_ICONS = [["PostgreSQL", "database"]] as const;

/** A synthetic logo that its owner allows only as a link to the project home page. */
export const SYNTHETIC_LINKED_LOGO = { skill: "React", link: "https://react.dev" } as const;

/** A synthetic logo shown with the trademark symbol its owner requires. */
export const SYNTHETIC_SYMBOL_LOGO = { skill: "Python", symbol: "™" } as const;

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
    // examples, not anyone's skills. PostgreSQL has a neutral icon; Playwright has
    // neither: the text-only fallback. Core stack references two of them.
    skills: {
      defaultCategory: "core-stack",
      coreStack: {
        id: "core-stack",
        label: "Core stack",
        icon: "layers",
        skills: ["TypeScript", "React"],
      },
      groups: [
        {
          id: "languages",
          label: "Languages",
          icon: "code-xml",
          skills: ["Rust", "TypeScript", "Python"],
        },
        { id: "web", label: "Web", icon: "monitor", skills: ["React", "Next.js", "Node.js"] },
        { id: "platform", label: "Platform", icon: "cloud", skills: ["PostgreSQL", "Docker"] },
        { id: "quality", label: "Quality", icon: "database", skills: ["Playwright"] },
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
      logos: {
        ...Object.fromEntries(SYNTHETIC_LOGOS),
        [SYNTHETIC_LINKED_LOGO.skill]: { file: "react", link: SYNTHETIC_LINKED_LOGO.link },
        [SYNTHETIC_SYMBOL_LOGO.skill]: { file: "python", symbol: SYNTHETIC_SYMBOL_LOGO.symbol },
      },
      icons: Object.fromEntries(SYNTHETIC_ICONS),
      logoCredits: ["Synthetic logo credit for tests: the shapes above are not real logos."],
    },
    // Synthetic practice records (REVAMP_07): with and without a description and
    // tags, and an empty category that the résumé must leave out. The topics
    // (REVAMP_07.1) arrange them three groups at a time: a curated topic, a
    // category topic that combines two records in one group, and a plain one.
    engineeringPractices: {
      categories: [
        {
          id: "craft",
          label: "Craft",
          icon: "shield-check",
          practices: [
            {
              id: "synthetic-testing",
              title: "Synthetic testing",
              icon: "list-checks",
              description: "Synthetic description for tests: not anyone's experience.",
              tags: ["Synthetic tag one", "Synthetic tag two"],
            },
            { id: "synthetic-review", title: "Synthetic review" },
            { id: "synthetic-pairing", title: "Synthetic pairing", tags: ["Synthetic tag three"] },
            { id: "synthetic-mentoring", title: "Synthetic mentoring" },
          ],
        },
        {
          id: "delivery",
          label: "Delivery",
          icon: "rocket",
          practices: [
            {
              id: "synthetic-release",
              title: "Synthetic release",
              description: "Another synthetic description for tests.",
            },
            {
              id: "synthetic-monitoring",
              title: "Synthetic monitoring",
              description:
                "A third synthetic description, longer than the others so that it wraps.",
            },
            { id: "synthetic-rollback", title: "Synthetic rollback" },
          ],
        },
        { id: "planned", label: "Planned", icon: "timer", practices: [] },
      ],
      defaultTopic: "delivery",
      topics: [
        {
          id: "highlights",
          label: "Highlights",
          name: "Highlights",
          groups: [
            {
              practices: ["synthetic-testing"],
              title: "Synthetic highlight",
              summary: "Synthetic description for tests",
              illustration: "switch",
            },
            {
              practices: ["synthetic-release"],
              title: "Second synthetic highlight",
              illustration: "trace",
            },
            {
              practices: ["synthetic-monitoring"],
              title: "Third synthetic highlight",
              illustration: "layers",
            },
          ],
        },
        {
          id: "craft",
          label: "Craft",
          name: "Synthetic craft",
          category: "craft",
          groups: [
            {
              practices: ["synthetic-testing", "synthetic-review"],
              illustration: "focus",
              icon: "shield-check",
            },
            { practices: ["synthetic-pairing"], illustration: "window" },
            { practices: ["synthetic-mentoring"], illustration: "orbit", icon: "users" },
          ],
        },
        {
          id: "delivery",
          label: "Delivery",
          name: "Delivery",
          category: "delivery",
          groups: [
            { practices: ["synthetic-release"], illustration: "chart" },
            { practices: ["synthetic-monitoring"], illustration: "frame", icon: "bell-ring" },
            { practices: ["synthetic-rollback"], illustration: "trace" },
          ],
        },
      ],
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
            // MP4 first, as the owner guide asks: every engine plays it (QA-05).
            sources: ["/videos/synthetic-recording.mp4", "/videos/synthetic-recording.webm"],
            poster: "/images/synthetic-poster.png",
            captions: {
              src: "/videos/synthetic-recording.vtt",
              language: "en",
              label: "English",
            },
            duration: "0:04",
            // The synthetic recording has no audio track; it still has captions.
            hasAudio: false,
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
        {
          slug: "schema-notes-animation",
          project: "schema-notes",
          title: "Schema Notes animation",
          summary: "A synthetic short animation for tests.",
          availability: "available",
          media: {
            type: "gif",
            src: "/images/synthetic-animation.gif",
            still: "/images/synthetic-still.png",
            alt: "Synthetic test animation: a block moving left to right",
            width: 96,
            height: 54,
          },
          transcript: "Synthetic transcript: a cyan block moves from left to right in three steps.",
          recordedOn: "2026-01-16",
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
      "public/images/synthetic-poster.png": SYNTHETIC_POSTER_PNG,
      "public/videos/synthetic-recording.mp4": readMedia("synthetic-recording.mp4"),
      "public/videos/synthetic-recording.webm": readMedia("synthetic-recording.webm"),
      "public/videos/synthetic-recording.vtt": readMedia("synthetic-recording.vtt"),
      "public/images/synthetic-animation.gif": readMedia("synthetic-animation.gif"),
      "public/images/synthetic-still.png": readMedia("synthetic-still.png"),
      "public/resume/synthetic-resume.pdf": "%PDF-1.4\n% synthetic test file\n%%EOF\n",
      ...Object.fromEntries(
        SYNTHETIC_LOGOS.map(([, logo], index) => [
          `public/images/technologies/${logo}.svg`,
          createSyntheticLogo(index),
        ]),
      ),
      ...Object.fromEntries(
        SYNTHETIC_ICONS.map(([, icon], index) => [
          `public/images/technologies/icons/${icon}.svg`,
          createSyntheticLogo(SYNTHETIC_LOGOS.length + index),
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
  const write = (filePath: string, contents: string | Uint8Array) => {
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
    // engineeringPractices → engineering-practices.yaml
    const fileName = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    write(`content/data/${fileName}.yaml`, stringify(record));
  }
  for (const [filePath, contents] of Object.entries(files)) write(filePath, contents);
}

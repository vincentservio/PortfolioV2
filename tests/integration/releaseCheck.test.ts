import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  createCompletedContent,
  createFocusedLaunchContent,
  writeContent,
  type TestContent,
} from "../fixtures/completedContent";

// Runs the real scripts/validate-content.ts, as pnpm content:validate and
// pnpm content:release-check do, on synthetic content in a temporary folder.
// The owner's content is never read here, so finishing it cannot break a test.

const TSX = createRequire(import.meta.url).resolve("tsx/cli");
const TSCONFIG = path.join(process.cwd(), "tsconfig.json");
const SCRIPT = path.join(process.cwd(), "scripts", "validate-content.ts");

// Each run starts a new Node.js process, which is slow on a busy machine.
const TIMEOUT = 30_000;

const CASE_STUDY_FILE = "content/case-studies/signal-kit.md";
const ARTICLE_FILE = "content/articles/synthetic-investigation.md";

function runChecks(content: TestContent) {
  const directory = mkdtempSync(path.join(tmpdir(), "portfolio-content-"));
  const run = (...scriptArguments: string[]) => {
    const result = spawnSync(
      process.execPath,
      [TSX, "--tsconfig", TSCONFIG, SCRIPT, ...scriptArguments],
      { cwd: directory, encoding: "utf8" },
    );
    return { status: result.status, output: result.stdout + result.stderr };
  };
  try {
    writeContent(directory, content);
    return { validate: run(), release: run("--release") };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

function change(update: (content: TestContent) => void): TestContent {
  const content = createCompletedContent();
  update(content);
  return content;
}

describe("content that is ready for release", () => {
  it.each([
    // Its Markdown includes bracketed technical text, some of it over several lines.
    ["completed content", createCompletedContent()],
    ["a focused launch", createFocusedLaunchContent()],
  ])(
    "%s passes both checks",
    (_name, content) => {
      const { validate, release } = runChecks(content);

      expect(validate.output).toContain("content files are valid");
      expect(validate.status).toBe(0);
      expect(release.output).toContain("content files are valid");
      expect(release.status).toBe(0);
    },
    TIMEOUT,
  );
});

describe("unfinished content", () => {
  it.each([
    [
      "a text placeholder",
      change(({ profile }) => {
        profile.name = "[PLACEHOLDER: Your Name]";
      }),
      "content/data/profile.yaml: name is still a placeholder ([PLACEHOLDER: Your Name])",
    ],
    [
      "a placeholder in a list",
      change(({ experience }) => {
        const [position] = experience.positions;
        if (position) position.achievements = ["[PLACEHOLDER: An accomplishment]"];
      }),
      "content/data/experience.yaml: positions[0].achievements[0] is still a placeholder",
    ],
    [
      "a placeholder portrait, before any file exists",
      change(({ profile, files }) => {
        profile.portrait.src = "[PLACEHOLDER: /images/portrait.jpg]";
        delete files["public/images/synthetic-portrait.svg"];
      }),
      "content/data/profile.yaml: portrait.src is still a placeholder",
    ],
    [
      "an unresolved metric",
      change(({ metrics }) => {
        const [metric] = metrics.metrics;
        if (metric) metric.claimStatus = "placeholder";
      }),
      "content/data/metrics.yaml: metrics[0].claimStatus is still a placeholder",
    ],
    [
      "an unresolved project",
      change(({ projects }) => {
        const [project] = projects.projects;
        if (project) project.claimStatus = "placeholder";
      }),
      "content/data/projects.yaml: projects[0].claimStatus is still a placeholder",
    ],
    [
      "a placeholder in a case study",
      change(({ files }) => {
        files[CASE_STUDY_FILE] = "## Problem\n\n[PLACEHOLDER: The problem]\n";
      }),
      `${CASE_STUDY_FILE}: line 3 is still a placeholder`,
    ],
    [
      "a placeholder in an article, continued on the next line",
      change(({ files }) => {
        files[ARTICLE_FILE] = "## Investigation\r\n\r\n[PLACEHOLDER: What failed\r\nand where]\r\n";
      }),
      `${ARTICLE_FILE}: line 3 is still a placeholder`,
    ],
    [
      "a draft article",
      change(({ articles }) => {
        const [article] = articles.articles;
        if (!article) return;
        article.status = "draft";
        delete article.publishedOn;
      }),
      '"synthetic-investigation" is still a draft',
    ],
  ])(
    "%s is valid during development but blocks a release",
    (_name, content, message) => {
      const { validate, release } = runChecks(content);

      expect(validate.output).toContain("content files are valid");
      expect(validate.status).toBe(0);
      expect(release.output).toContain(message);
      expect(release.status).toBe(1);
    },
    TIMEOUT,
  );
});

describe("broken content", () => {
  it.each([
    [
      "an unknown project icon",
      change(({ projects }) => {
        const [project] = projects.projects;
        if (project) (project as { icon?: string }).icon = "rocket";
      }),
      'projects.0.icon: Invalid option: expected one of "shield"',
    ],
    [
      "a technology logo that is not in public/",
      change(({ files }) => {
        delete files["public/images/technologies/react.svg"];
      }),
      'logos["React"] "react": public/images/technologies/react.svg does not exist',
    ],
    [
      "a technology logo with a script",
      change(({ files }) => {
        files["public/images/technologies/react.svg"] =
          '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
      }),
      "is not a safe static SVG (it contains a <script> element)",
    ],
    [
      "a technology logo that loads another file",
      change(({ files }) => {
        files["public/images/technologies/react.svg"] =
          '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://example.com/logo.png"/></svg>';
      }),
      "is not a safe static SVG (it contains an embedded or linked element)",
    ],
    [
      "a technology logo that is not an SVG",
      change(({ files }) => {
        files["public/images/technologies/react.svg"] = "<html><body>not a logo</body></html>";
      }),
      "is not a safe static SVG (it does not start with an <svg> element)",
    ],
    [
      "a logo for a skill shown only on the résumé that is not in public/",
      change(({ skills, files }) => {
        skills.overview = skills.overview.filter((skill) => skill !== "Rust");
        delete files["public/images/technologies/rust.svg"];
      }),
      'logos["Rust"] "rust": public/images/technologies/rust.svg does not exist',
    ],
    [
      "a logo for a skill that is not in any group",
      change(({ skills }) => {
        skills.logos = { ...skills.logos, Kotlin: "react" };
      }),
      '"Kotlin" is not in any group (logos are keyed by the exact skill name)',
    ],
    [
      "a logo for a placeholder skill",
      change(({ skills }) => {
        skills.groups.push({
          id: "pending",
          label: "Pending",
          icon: "cloud",
          skills: ["[PLACEHOLDER: Cloud]"],
        });
        skills.logos = { ...skills.logos, "[PLACEHOLDER: Cloud]": "docker" };
      }),
      "is still a placeholder; add a logo only once the skill is real",
    ],
    [
      "a neutral icon that is not in public/",
      change(({ files }) => {
        delete files["public/images/technologies/icons/database.svg"];
      }),
      'icons["PostgreSQL"] "database": public/images/technologies/icons/database.svg does not exist',
    ],
    [
      "a neutral icon with a script",
      change(({ files }) => {
        files["public/images/technologies/icons/database.svg"] =
          '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
      }),
      "is not a safe static SVG (it contains a <script> element)",
    ],
    [
      "a skill with both a logo and a neutral icon",
      change(({ skills }) => {
        skills.icons = { ...skills.icons, Rust: "database" };
      }),
      '"Rust" already has a logo; remove it from logos or from icons',
    ],
    [
      "an icon for a skill that is not in any group",
      change(({ skills }) => {
        skills.icons = { ...skills.icons, Kotlin: "database" };
      }),
      '"Kotlin" is not in any group (icons are keyed by the exact skill name)',
    ],
    [
      "a logo link that is not an https:// URL",
      change(({ skills }) => {
        skills.logos = { ...skills.logos, React: { file: "react", link: "javascript:alert(1)" } };
      }),
      "must be an https:// URL",
    ],
    [
      "a logo symbol that is not a trademark symbol",
      change(({ skills }) => {
        skills.logos = { ...skills.logos, Python: { file: "python", symbol: "(c)" } };
      }),
      'logos.Python.symbol: must be "™" or "®"',
    ],
    [
      "a logo name that is not a file name",
      change(({ skills }) => {
        skills.logos = { ...skills.logos, React: "../react" };
      }),
      "must use lowercase letters, numbers and hyphens",
    ],
    [
      "a headline highlight that is not in the headline",
      change(({ profile }) => {
        profile.headlineHighlight = "reliable";
      }),
      '"reliable" does not appear in the headline',
    ],
    [
      "a portrait that is not in public/",
      change(({ files }) => {
        delete files["public/images/synthetic-portrait.svg"];
      }),
      'portrait.src "/images/synthetic-portrait.svg" does not exist in public/',
    ],
    [
      "a portrait path that names a folder",
      change(({ profile }) => {
        profile.portrait.src = "/images";
      }),
      'portrait.src "/images" does not exist in public/',
    ],
    [
      "a missing résumé PDF",
      change(({ files }) => {
        delete files["public/resume/synthetic-resume.pdf"];
      }),
      'resumeFile "/resume/synthetic-resume.pdf" is not in public/',
    ],
    [
      "a missing captions file",
      change(({ files }) => {
        delete files["public/videos/synthetic-recording.vtt"];
      }),
      'refers to "/videos/synthetic-recording.vtt", which is not in public/',
    ],
    [
      "a verified claim without evidence",
      change(({ metrics }) => {
        const [metric] = metrics.metrics;
        if (metric) delete metric.evidenceNote;
      }),
      "verified needs an evidenceUrl (public) or an evidenceNote (private)",
    ],
    [
      "a case study without a project",
      change(({ files }) => {
        files["content/case-studies/removed-project.md"] = "## Problem\n\nOld text.\n";
      }),
      "content/case-studies/removed-project.md: no record in content/data/projects.yaml",
    ],
    [
      "an article body without an article",
      change(({ files }) => {
        files["content/articles/ideas/abandoned.md"] = "## Idea\n\nOld text.\n";
      }),
      "content/articles/ideas/abandoned.md: no record in content/data/articles.yaml",
    ],
    [
      "an unknown position on the overview",
      change(({ experience }) => {
        experience.overview = ["removed-role"];
      }),
      'overview.0: "removed-role" is not a position id',
    ],
    [
      "an unknown project on the overview",
      change(({ projects }) => {
        projects.overview = ["removed-project"];
      }),
      'overview.0: "removed-project" is not a project slug',
    ],
  ])(
    "%s fails both checks with a message that says what to fix",
    (_name, content, message) => {
      const { validate, release } = runChecks(content);

      for (const result of [validate, release]) {
        expect(result.output).toContain(message);
        expect(result.status).toBe(1);
      }
    },
    TIMEOUT,
  );
});

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { isAllowedExternalUrl, isInternalPath } from "@/lib/destinations";

import { CONTENT_DIRECTORY } from "./contentFiles";
import { extractSectionHeadings, type Heading } from "./headings";
import { ContentError } from "./parseContent";

// Server-only: long-form Markdown documents (case studies and article bodies).

// Long-form case studies: one Markdown file per project, named after its slug.
export const CASE_STUDY_DIRECTORY = "case-studies";
// Article bodies: one Markdown file per article, named after its slug.
export const ARTICLE_DIRECTORY = "articles";

/** A long-form Markdown document: a case study or an article body. */
export interface MarkdownDocument {
  markdown: string;
  /** The "## " section headings, in order, for the table of contents. */
  headings: Heading[];
}

// Inline links "[text](destination)" and autolinks "<https://…>", outside code.
const MARKDOWN_LINK = /\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)|<([a-z][a-z0-9+.-]*:[^>\s]+)>/gi;

/** Lines that are Markdown text, not fenced code, so code samples are never checked as links. */
function getProseLines(markdown: string): string[] {
  let isInsideCodeFence = false;
  return markdown.split(/\r?\n/).filter((line) => {
    if (/^\s*(```|~~~)/.test(line)) {
      isInsideCodeFence = !isInsideCodeFence;
      return false;
    }
    return !isInsideCodeFence;
  });
}

/** Problems with a document's headings, links and images, as readable sentences. */
export function findMarkdownProblems(markdown: string, headings: Heading[]): string[] {
  const problems: string[] = [];
  const seenIds = new Set<string>();
  for (const heading of headings) {
    if (/[`*_[\]<>]/.test(heading.text)) {
      problems.push(`heading "${heading.text}" must be plain text (no Markdown formatting)`);
    }
    if (heading.id === "" || seenIds.has(heading.id)) {
      problems.push(`heading "${heading.text}" needs a unique name`);
    }
    seenIds.add(heading.id);
  }

  for (const line of getProseLines(markdown)) {
    if (/!\[[^\]]*\]\(/.test(line)) {
      problems.push("images are not supported in long-form content yet");
    }
    for (const match of line.matchAll(MARKDOWN_LINK)) {
      const destination = match[1] ?? match[2] ?? "";
      const isSafe =
        destination.startsWith("#") ||
        isInternalPath(destination) ||
        isAllowedExternalUrl(destination);
      if (!isSafe) {
        problems.push(
          `link "${destination}" must be #section, /internal/path, https:// or mailto:`,
        );
      }
    }
  }
  return problems;
}

/**
 * Reads content/<directory>/<slug>.md. Section headings must be plain text with
 * unique anchors, so every table-of-contents link points at exactly one heading,
 * and every link must follow the site's destination policy (src/lib/destinations.ts).
 */
function readMarkdownDocument(directory: string, slug: string, kind: string): MarkdownDocument {
  const displayPath = `content/${directory}/${slug}.md`;
  let markdown: string;
  try {
    markdown = readFileSync(path.join(CONTENT_DIRECTORY, directory, `${slug}.md`), "utf8");
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentError(`${displayPath}: ${kind} could not be read (${reason})`);
  }

  const headings = extractSectionHeadings(markdown);
  const problems = findMarkdownProblems(markdown, headings);
  if (problems.length > 0) {
    const problemLines = problems.map((problem) => `  - ${problem}`).join("\n");
    throw new ContentError(`${displayPath}: invalid ${kind}\n${problemLines}`);
  }
  return { markdown, headings };
}

/** Every Markdown file in content/<directory>, including any in subfolders, as "name.md". */
export function listMarkdownFiles(directory: string): string[] {
  const directoryPath = path.join(CONTENT_DIRECTORY, directory);
  if (!existsSync(directoryPath)) return [];
  return readdirSync(directoryPath, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.md$/i.test(file))
    .map((file) => file.replaceAll("\\", "/"))
    .sort();
}

/** The Markdown case study for a project: content/case-studies/<slug>.md. */
export function getCaseStudy(slug: string): MarkdownDocument {
  return readMarkdownDocument(CASE_STUDY_DIRECTORY, slug, "case study");
}

/** The Markdown body of an article: content/articles/<slug>.md. */
export function getArticleBody(slug: string): MarkdownDocument {
  return readMarkdownDocument(ARTICLE_DIRECTORY, slug, "article");
}

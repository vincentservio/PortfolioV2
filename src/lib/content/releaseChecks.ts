import { CONTENT_FILES, readContentFile } from "./contentFiles";
import {
  findMissingDemoMedia,
  findShowcaseReferenceErrors,
  getArticles,
  getMetrics,
  getOverviewSkills,
  getPortrait,
  getProjects,
  getResumeFile,
} from "./loadContent";
import {
  ARTICLE_DIRECTORY,
  CASE_STUDY_DIRECTORY,
  getArticleBody,
  getCaseStudy,
  listMarkdownFiles,
} from "./markdown";
import { ContentError } from "./parseContent";
import { findPlaceholderLineNumbers } from "./placeholders";

// Server-only: checks across content files, used by pnpm content:validate,
// pnpm content:release-check and the integration tests. The pages never call them.

/** Runs one of the loaders the pages use, and returns its content error, if any. */
function findLoadErrors(load: () => unknown): string[] {
  try {
    load();
    return [];
  } catch (error) {
    if (!(error instanceof ContentError)) throw error;
    return [error.message];
  }
}

/**
 * Markdown files that no record uses, such as the text of a removed project. No
 * page shows them, so they are reported rather than silently ignored. Names must
 * match exactly: "My-Note.md" is not "my-note.md" on the server that builds the site.
 */
function findUnusedMarkdown(directory: string, slugs: string[], recordsPath: string): string[] {
  const expectedFiles = slugs.map((slug) => `${slug}.md`);
  return listMarkdownFiles(directory)
    .filter((file) => !expectedFiles.includes(file))
    .map(
      (file) =>
        `content/${directory}/${file}: no record in content/${recordsPath} has this file's name as its slug (add or correct the record, rename the file, or delete it)`,
    );
}

/**
 * Links between content files, and to files in public/, that no single schema
 * can check: every record has its Markdown file and every Markdown file has its
 * record, every project reference names a real project, and the portrait,
 * recordings and résumé exist. A placeholder portrait is allowed here.
 * Used by pnpm content:validate, pnpm content:release-check and the integration tests.
 */
export function findContentReferenceErrors(): string[] {
  const errors: string[] = [];
  const { projects } = getProjects();
  const slugs = projects.map((project) => project.slug);

  for (const slug of slugs) errors.push(...findLoadErrors(() => getCaseStudy(slug)));
  errors.push(...findUnusedMarkdown(CASE_STUDY_DIRECTORY, slugs, CONTENT_FILES.projects.path));

  const { demos } = readContentFile(CONTENT_FILES.demos);
  demos.forEach((demo, index) => {
    if (!slugs.includes(demo.project)) {
      errors.push(
        `content/${CONTENT_FILES.demos.path}: demos[${index}].project "${demo.project}" is not a project slug`,
      );
    }
  });
  errors.push(...findMissingDemoMedia(demos));
  for (const project of projects) errors.push(...findShowcaseReferenceErrors(project, demos));

  const { articles } = readContentFile(CONTENT_FILES.articles);
  articles.forEach((article, index) => {
    errors.push(...findLoadErrors(() => getArticleBody(article.slug)));
    if (article.project && !slugs.includes(article.project)) {
      errors.push(
        `content/${CONTENT_FILES.articles.path}: articles[${index}].project "${article.project}" is not a project slug`,
      );
    }
  });

  errors.push(
    ...findUnusedMarkdown(
      ARTICLE_DIRECTORY,
      articles.map((article) => article.slug),
      CONTENT_FILES.articles.path,
    ),
  );

  errors.push(
    ...findLoadErrors(getPortrait),
    ...findLoadErrors(getResumeFile),
    ...findLoadErrors(getOverviewSkills),
  );

  getMetrics().forEach((metric, index) => {
    if (metric.project && !slugs.includes(metric.project)) {
      errors.push(
        `content/${CONTENT_FILES.metrics.path}: metrics[${index}].project "${metric.project}" is not a project slug`,
      );
    }
  });
  return errors;
}

/** Every line of one Markdown file on which a placeholder starts. */
function findPlaceholderLines(directory: string, slug: string, markdown: string): string[] {
  return findPlaceholderLineNumbers(markdown).map(
    (lineNumber) => `content/${directory}/${slug}.md: line ${lineNumber} is still a placeholder`,
  );
}

/** Every case study and article line that still contains a placeholder, for the release check. */
export function findLongFormPlaceholders(): string[] {
  const caseStudyLines = getProjects().projects.flatMap(({ slug }) =>
    findPlaceholderLines(CASE_STUDY_DIRECTORY, slug, getCaseStudy(slug).markdown),
  );
  const articleLines = getArticles().articles.flatMap(({ slug }) =>
    findPlaceholderLines(ARTICLE_DIRECTORY, slug, getArticleBody(slug).markdown),
  );
  return [...caseStudyLines, ...articleLines];
}

/**
 * Every article still marked draft. The release check rejects them: a draft is
 * exported for previewing, so it must be published or removed before a public release.
 */
export function findDraftArticles(): string[] {
  return getArticles()
    .articles.filter((article) => article.status === "draft")
    .map(
      (article) =>
        `content/${CONTENT_FILES.articles.path}: "${article.slug}" is still a draft (publish it or remove it before release)`,
    );
}

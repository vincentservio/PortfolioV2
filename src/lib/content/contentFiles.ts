import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import type { z } from "zod";

import { ContentError, parseContent } from "./parseContent";
import {
  articlesSchema,
  commonCopySchema,
  demosCopySchema,
  demosSchema,
  engineeringPracticesSchema,
  errorsCopySchema,
  experienceSchema,
  metricsSchema,
  navigationCopySchema,
  overviewCopySchema,
  previewCopySchema,
  profileSchema,
  projectsCopySchema,
  projectsSchema,
  qualificationsSchema,
  resumeCopySchema,
  contactCopySchema,
  skillsSchema,
  socialsSchema,
  writingCopySchema,
} from "./schemas";

// Server-only: the YAML content files, the schema that validates each one, and
// the reader. The getters in loadContent.ts and the release tooling build on it.

export const CONTENT_DIRECTORY = path.join(process.cwd(), "content");
export const PUBLIC_DIRECTORY = path.join(process.cwd(), "public");

/**
 * True when a public path ("/videos/demo.mp4") names a regular file inside
 * public/. A directory, or a link whose target lies outside public/, does not
 * count, so the export never publishes something other than the intended file.
 */
export function isPublicFile(publicPath: string): boolean {
  const filePath = path.join(PUBLIC_DIRECTORY, publicPath);
  if (!existsSync(filePath)) return false;
  const realFilePath = realpathSync(filePath);
  const realPublicDirectory = realpathSync(PUBLIC_DIRECTORY);
  return realFilePath.startsWith(realPublicDirectory + path.sep) && statSync(realFilePath).isFile();
}

export interface ContentFile<Schema extends z.ZodType> {
  path: string;
  schema: Schema;
  /**
   * Content that is never part of the static export (the /preview route). It is
   * still schema-validated, but its placeholders do not block a public release.
   */
  isDevelopmentOnly?: boolean;
}

/** Every YAML content file, with the schema that validates it. */
export const CONTENT_FILES = {
  commonCopy: { path: "copy/common.yaml", schema: commonCopySchema },
  navigationCopy: { path: "copy/navigation.yaml", schema: navigationCopySchema },
  overviewCopy: { path: "copy/overview.yaml", schema: overviewCopySchema },
  projectsCopy: { path: "copy/projects.yaml", schema: projectsCopySchema },
  previewCopy: { path: "copy/preview.yaml", schema: previewCopySchema, isDevelopmentOnly: true },
  profile: { path: "data/profile.yaml", schema: profileSchema },
  socials: { path: "data/socials.yaml", schema: socialsSchema },
  metrics: { path: "data/metrics.yaml", schema: metricsSchema },
  skills: { path: "data/skills.yaml", schema: skillsSchema },
  engineeringPractices: {
    path: "data/engineering-practices.yaml",
    schema: engineeringPracticesSchema,
  },
  experience: { path: "data/experience.yaml", schema: experienceSchema },
  projects: { path: "data/projects.yaml", schema: projectsSchema },
  demosCopy: { path: "copy/demos.yaml", schema: demosCopySchema },
  demos: { path: "data/demos.yaml", schema: demosSchema },
  writingCopy: { path: "copy/writing.yaml", schema: writingCopySchema },
  articles: { path: "data/articles.yaml", schema: articlesSchema },
  qualifications: { path: "data/qualifications.yaml", schema: qualificationsSchema },
  resumeCopy: { path: "copy/resume.yaml", schema: resumeCopySchema },
  contactCopy: { path: "copy/contact.yaml", schema: contactCopySchema },
  errorsCopy: { path: "copy/errors.yaml", schema: errorsCopySchema },
} as const;

export function readContentFile<Schema extends z.ZodType>(
  contentFile: ContentFile<Schema>,
): z.output<Schema> {
  const displayPath = `content/${contentFile.path}`;
  let source: string;
  try {
    source = readFileSync(path.join(CONTENT_DIRECTORY, contentFile.path), "utf8");
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentError(`${displayPath}: file could not be read (${reason})`);
  }
  return parseContent(displayPath, source, contentFile.schema);
}

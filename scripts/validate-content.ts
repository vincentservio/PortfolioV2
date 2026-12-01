// Validates every YAML content file against its schema, the links between
// content files, and the Markdown case studies.
//
//   pnpm content:validate        placeholders are allowed (development)
//   pnpm content:release-check   any remaining placeholder fails (public release)
//
// Files marked isDevelopmentOnly in CONTENT_FILES are schema-checked in both
// modes but never block a release: they are not part of the static export.

import { CONTENT_FILES, readContentFile, type ContentFile } from "@/lib/content/loadContent";
import { ContentError } from "@/lib/content/parseContent";
import { findPlaceholderFields } from "@/lib/content/placeholders";
import {
  findContentReferenceErrors,
  findDraftArticles,
  findLongFormPlaceholders,
} from "@/lib/content/releaseChecks";
import type { z } from "zod";

const isReleaseCheck = process.argv.includes("--release");

let errorCount = 0;
let placeholderCount = 0;

// Widened to the base schema type: this script only needs to know whether each file is valid.
const contentFiles: ContentFile<z.ZodType>[] = Object.values(CONTENT_FILES);

for (const contentFile of contentFiles) {
  try {
    const content = readContentFile(contentFile);
    if (contentFile.isDevelopmentOnly) continue;

    const placeholders = findPlaceholderFields(content);
    placeholderCount += placeholders.length;

    if (isReleaseCheck) {
      for (const placeholder of placeholders) {
        console.error(
          `content/${contentFile.path}: ${placeholder.fieldPath} is still a placeholder (${placeholder.value})`,
        );
      }
    }
  } catch (error) {
    if (!(error instanceof ContentError)) throw error;
    errorCount += 1;
    console.error(error.message);
  }
}

const fileCount = contentFiles.length;

// Cross-file links and case studies can only be checked once every file is valid.
if (errorCount === 0) {
  const referenceErrors = findContentReferenceErrors();
  errorCount += referenceErrors.length;
  for (const referenceError of referenceErrors) console.error(referenceError);
}

let draftArticles: string[] = [];
if (errorCount === 0) {
  const longFormPlaceholders = findLongFormPlaceholders();
  placeholderCount += longFormPlaceholders.length;
  // Drafts are exported so they can be previewed, so a public release must not contain any.
  draftArticles = findDraftArticles();
  if (isReleaseCheck) {
    for (const longFormPlaceholder of longFormPlaceholders) console.error(longFormPlaceholder);
    for (const draftArticle of draftArticles) console.error(draftArticle);
  }
}

if (errorCount > 0) {
  console.error(`\n${errorCount} content problems found (${fileCount} YAML files checked).`);
  process.exit(1);
}

if (isReleaseCheck && (placeholderCount > 0 || draftArticles.length > 0)) {
  console.error(
    `\nNot ready for release: ${placeholderCount} placeholder values and ${draftArticles.length} draft articles remain. Replace the placeholders (or remove optional fields), and publish or remove each draft.`,
  );
  process.exit(1);
}

console.log(`${fileCount} content files are valid.`);
if (!isReleaseCheck && placeholderCount > 0) {
  console.log(
    `${placeholderCount} placeholder values remain (allowed during development; run pnpm content:release-check before release).`,
  );
}

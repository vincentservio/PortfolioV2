import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import * as loadContent from "@/lib/content/loadContent";
import * as releaseChecks from "@/lib/content/releaseChecks";
import * as schemas from "@/lib/content/schemas";

// BUILD_ORDER_08 split the content schemas and loaders into smaller modules.
// These checks keep the public import paths stable and the dependencies one-way.

const CONTENT_LIBRARY = path.join(process.cwd(), "src", "lib", "content");

function importsOf(file: string): string[] {
  const source = readFileSync(path.join(CONTENT_LIBRARY, file), "utf8");
  return [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1] ?? "");
}

describe("content module organization", () => {
  it("keeps every schema reachable from @/lib/content/schemas", () => {
    for (const name of [
      "commonCopySchema",
      "navigationCopySchema",
      "errorsCopySchema",
      "profileSchema",
      "metricsSchema",
      "experienceSchema",
      "projectsSchema",
      "demosSchema",
      "articlesSchema",
      "PRIMARY_NAVIGATION_ROUTES",
      "CLAIM_STATUSES",
      "getProjectPath",
      "getDemoPath",
      "getArticlePath",
    ]) {
      expect(schemas, name).toHaveProperty(name);
    }
  });

  it("does not expose the schema building blocks", () => {
    for (const name of ["requiredText", "identifier", "linkAction", "findDuplicates"]) {
      expect(schemas, name).not.toHaveProperty(name);
    }
  });

  it("keeps the loaders and the Markdown readers on @/lib/content/loadContent", () => {
    for (const name of [
      "CONTENT_FILES",
      "readContentFile",
      "getCaseStudy",
      "getArticleBody",
      "findMarkdownProblems",
      "getErrorsCopy",
      "withoutPrivateEvidence",
    ]) {
      expect(loadContent, name).toHaveProperty(name);
    }
  });

  it("keeps the release checks out of the page loaders", () => {
    for (const name of [
      "findContentReferenceErrors",
      "findLongFormPlaceholders",
      "findDraftArticles",
    ]) {
      expect(releaseChecks, name).toHaveProperty(name);
      expect(loadContent, name).not.toHaveProperty(name);
    }
    // One-way: the release checks build on the loaders, never the reverse.
    for (const file of ["loadContent.ts", "contentFiles.ts", "markdown.ts"]) {
      expect(importsOf(file), file).not.toContain("./releaseChecks");
    }
  });

  it("keeps each schema module independent of the others except the shared blocks", () => {
    const schemaFiles = readdirSync(path.join(CONTENT_LIBRARY, "schemas")).filter(
      (file) => file !== "index.ts",
    );
    for (const file of schemaFiles) {
      const siblings = importsOf(path.join("schemas", file)).filter((source) =>
        source.startsWith("./"),
      );
      for (const sibling of siblings) {
        expect(["./shared", "./routes"], `${file} imports ${sibling}`).toContain(sibling);
      }
    }
  });
});

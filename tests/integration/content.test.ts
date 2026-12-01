import { describe, expect, it } from "vitest";

import type { z } from "zod";

import { CONTENT_FILES, readContentFile, type ContentFile } from "@/lib/content/loadContent";

const contentFileEntries: [string, ContentFile<z.ZodType>][] = Object.entries(CONTENT_FILES);

// Loads the real repository content through the same path the build uses.
describe("repository content", () => {
  it.each(contentFileEntries)("%s passes schema validation", (_name, contentFile) => {
    expect(() => readContentFile(contentFile)).not.toThrow();
  });

  it("reports a missing content file by its repository path", () => {
    const missingFile = { path: "data/does-not-exist.yaml", schema: CONTENT_FILES.profile.schema };

    expect(() => readContentFile(missingFile)).toThrow(
      "content/data/does-not-exist.yaml: file could not be read",
    );
  });
});

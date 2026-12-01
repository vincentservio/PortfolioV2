import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { expect, test } from "@playwright/test";

import { CONTENT_FILES, getProjects, readContentFile } from "@/lib/content/loadContent";
import { getProjectPath } from "@/lib/content/schemas";

// A private evidenceNote says where non-public evidence is kept. It must never
// be published: not in the exported HTML, the React Server Component payloads
// (.txt) or any JavaScript bundle. This scans every file in out/ for every
// evidenceNote in the stored content, which may have none: contentScenarios.test.tsx
// and projects.test.ts always check synthetic notes. It runs in the desktop project only.

const EXPORT_DIRECTORY = path.join(process.cwd(), "out");

function listFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory() ? listFiles(entryPath) : [entryPath];
  });
}

function findStoredEvidenceNotes(): string[] {
  const { metrics } = readContentFile(CONTENT_FILES.metrics);
  const { projects } = readContentFile(CONTENT_FILES.projects);
  return [...metrics, ...projects].flatMap((claim) =>
    claim.evidenceNote ? [claim.evidenceNote] : [],
  );
}

test("no private evidence note appears anywhere in the static export", () => {
  const exportedFiles = listFiles(EXPORT_DIRECTORY).filter((filePath) =>
    /\.(html|txt|js|json|css)$/.test(filePath),
  );
  const contents = exportedFiles.map((filePath) => readFileSync(filePath, "utf8"));
  const findFilesContaining = (text: string) =>
    exportedFiles.filter((_filePath, index) => contents[index]?.includes(text));

  // Text that is published must be found, which proves the scan reads the real pages.
  const publicText = getProjectPath(getProjects().featuredProject.slug);
  expect(findFilesContaining(publicText).length).toBeGreaterThan(0);

  for (const evidenceNote of findStoredEvidenceNotes()) {
    // Also as it would be written inside JSON and JavaScript, with quotes escaped.
    const escapedNote = JSON.stringify(evidenceNote).slice(1, -1);
    expect(findFilesContaining(evidenceNote)).toEqual([]);
    expect(findFilesContaining(escapedNote)).toEqual([]);
  }
});

import { expect, test } from "@playwright/test";

import { getProjects } from "@/lib/content/loadContent";
import { getProjectPath } from "@/lib/content/schemas";

// Regression tests for scripts/serve-static-export.ts, the server the browser
// tests run against. They use HTTP requests only, so they run in the desktop project alone.

test("serves pages and assets with their MIME types", async ({ request, page }) => {
  const pageResponse = await request.get("/");
  expect(pageResponse.status()).toBe(200);
  expect(pageResponse.headers()["content-type"]).toContain("text/html");

  await page.goto("/");
  const stylesheetPath = await page.locator('link[rel="stylesheet"]').first().getAttribute("href");
  expect(stylesheetPath).toBeTruthy();

  const stylesheetResponse = await request.get(stylesheetPath ?? "");
  expect(stylesheetResponse.status()).toBe(200);
  expect(stylesheetResponse.headers()["content-type"]).toContain("text/css");
});

test("never serves files outside out/", async ({ request }) => {
  for (const traversalPath of ["/..%2f..%2fpackage.json", "/..%5c..%5cpackage.json"]) {
    const response = await request.get(traversalPath);
    expect(response.status(), traversalPath).toBe(404);
  }
});

test("rejects malformed URL encoding without crashing", async ({ request }) => {
  const malformedResponse = await request.get("/%E0%A4%A");
  expect(malformedResponse.status()).toBe(400);

  const followUpResponse = await request.get("/");
  expect(followUpResponse.status()).toBe(200);
});

// Next.js requests each route segment's prefetch payload as
// /<route>/__next.<segment path joined with dots>.txt (QA-01, BUILD_ORDER_09).
// Next.js 16.4.6 writes that file correctly when it builds on Linux, but on
// Windows it keeps a backslash in the segment path and writes a nested
// __next.<segment>/__PAGE__.txt folder instead, so the request is a 404 and
// the client falls back to fetching the full page payload. The deployment
// export must be built on Linux (as CI does). If a Windows build ever passes,
// Next.js has fixed the bug and the expected failure below should be removed.
test("exports segment prefetch payloads where the client requests them", async ({ request }) => {
  test.fail(
    process.platform === "win32",
    "Known Next.js 16.4.6 Windows export path bug (docs/reviews/BUILD_ORDER_09_QA_REPORT.md, QA-01)",
  );
  for (const payloadPath of [
    "/projects/__next.projects.__PAGE__.txt",
    `${getProjectPath(getProjects().featuredProject.slug)}/__next.projects.$d$slug.__PAGE__.txt`,
  ]) {
    const response = await request.get(payloadPath);
    expect(response.status(), payloadPath).toBe(200);
  }
});

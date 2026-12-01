// Serves the static export in `out/` so browser tests run against exactly what
// will be deployed. `next start` cannot serve a static export.

import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const EXPORT_DIRECTORY = path.resolve("out");
const PORT = Number(process.env.PORT ?? 3100);

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".vtt": "text/vtt; charset=utf-8",
  ".xml": "application/xml",
};

if (!existsSync(EXPORT_DIRECTORY)) {
  console.error("out/ does not exist. Run `pnpm build` first.");
  process.exit(1);
}

function isFile(filePath: string): boolean {
  return existsSync(filePath) && statSync(filePath).isFile();
}

/**
 * Maps a decoded URL path to a file, following static hosting conventions
 * (/about -> about.html). Returns null for missing files and for paths that
 * escape out/ (for example "/..%2f..%2fpackage.json").
 */
function resolveExportFile(decodedPath: string): string | null {
  const requestedPath = path.join(EXPORT_DIRECTORY, decodedPath);
  const isInsideExport =
    requestedPath === EXPORT_DIRECTORY || requestedPath.startsWith(EXPORT_DIRECTORY + path.sep);
  if (!isInsideExport) return null;

  const candidates = [
    requestedPath,
    `${requestedPath}.html`,
    path.join(requestedPath, "index.html"),
  ];
  return candidates.find(isFile) ?? null;
}

createServer((request, response) => {
  const urlPath = new URL(request.url ?? "/", "http://localhost").pathname;

  // decodeURIComponent throws on malformed encodings such as "/%E0%A4%A".
  // Without this guard, one bad request would crash the server mid-test.
  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(urlPath);
  } catch {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Bad request: malformed URL encoding");
    return;
  }

  const filePath = resolveExportFile(decodedPath);
  const servedPath = filePath ?? path.join(EXPORT_DIRECTORY, "404.html");
  const contentType = CONTENT_TYPES[path.extname(servedPath)] ?? "application/octet-stream";

  response.writeHead(filePath ? 200 : 404, { "Content-Type": contentType });
  response.end(readFileSync(servedPath));
}).listen(PORT, () => {
  console.log(`Serving out/ at http://localhost:${PORT}`);
});

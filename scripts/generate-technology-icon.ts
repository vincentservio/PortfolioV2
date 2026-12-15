// Writes a neutral concept icon for a skill that has no brand logo of its own
// (SQL, REST APIs, WCAG, …): public/images/technologies/icons/<name>.svg.
//
// Usage: pnpm exec tsx scripts/generate-technology-icon.ts <lucide-icon-name> […]
//   e.g. pnpm exec tsx scripts/generate-technology-icon.ts database gauge
//
// The drawing is the Lucide icon of that name (lucide-react, already a
// dependency; ISC license, see public/images/technologies/LICENSES.txt), drawn
// in the site's $textSecondary color so it reads as a neutral marker, never as
// a technology's own logo. Then add the skill to `icons` in content/data/skills.yaml.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import * as lucide from "lucide-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const ICON_DIRECTORY = path.resolve("public/images/technologies/icons");

/** The icon color: the $textSecondary token, read from the one file that defines colors. */
function readIconColor(): string {
  const tokens = readFileSync(path.resolve("src/styles/_vars.scss"), "utf8");
  const color = /^\$textSecondary:\s*(#[0-9a-f]{3,6});/im.exec(tokens)?.[1];
  if (!color) throw new Error("$textSecondary is not a hex color in src/styles/_vars.scss");
  return color.toLowerCase();
}

/** "database-search" → "DatabaseSearch", the name lucide-react exports it under. */
function toComponentName(iconName: string): string {
  return iconName
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

const iconNames = process.argv.slice(2);
if (iconNames.length === 0) {
  console.error("Usage: pnpm exec tsx scripts/generate-technology-icon.ts <lucide-icon-name> […]");
  process.exit(1);
}

const color = readIconColor();
mkdirSync(ICON_DIRECTORY, { recursive: true });
for (const iconName of iconNames) {
  const Icon = (lucide as unknown as Record<string, lucide.LucideIcon | undefined>)[
    toComponentName(iconName)
  ];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(iconName) || !Icon) {
    console.error(`"${iconName}" is not a Lucide icon name (see lucide.dev/icons)`);
    process.exit(1);
  }
  const markup = renderToStaticMarkup(createElement(Icon, { color, size: 24, strokeWidth: 2 }))
    // The class names only matter inside a React app; the file is shown with <img>.
    .replace(/\sclass="[^"]*"/, "")
    // Inside <img>, currentColor would be black: some icons fill small dots with it.
    .replaceAll(/currentColor/gi, color);
  writeFileSync(path.join(ICON_DIRECTORY, `${iconName}.svg`), `${markup}\n`);
  console.log(`public/images/technologies/icons/${iconName}.svg`);
}

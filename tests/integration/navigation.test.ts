import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  CONTENT_FILES,
  getNavigationCopy,
  getSocialLinks,
  readContentFile,
} from "@/lib/content/loadContent";
import { containsPlaceholder } from "@/lib/content/placeholders";

const APP_DIRECTORY = path.join(process.cwd(), "src", "app");

/** Maps a URL path to the App Router file that renders it: "/projects" -> src/app/projects/page.tsx. */
function routeFileFor(href: string): string {
  return path.join(APP_DIRECTORY, ...href.split("/").filter(Boolean), "page.tsx");
}

describe("navigation content", () => {
  const navigationCopy = getNavigationCopy();
  const destinations = [
    ...navigationCopy.primaryNavigation.items.map((item) => item.href),
    navigationCopy.contactAction.href,
  ];

  it.each(destinations)(
    "links %s to an existing route, so navigation has no dead links",
    (href) => {
      expect(
        existsSync(routeFileFor(href)),
        `missing ${path.relative(process.cwd(), routeFileFor(href))}`,
      ).toBe(true);
    },
  );

  it("lists the five approved primary destinations", () => {
    // The owner may reorder the items, so only the set of destinations is fixed.
    expect(navigationCopy.primaryNavigation.items.map((item) => item.href).sort()).toEqual([
      "/",
      "/demos",
      "/projects",
      "/resume",
      "/writing",
    ]);
  });
});

describe("social links content", () => {
  it("turns placeholder destinations into null and keeps real ones", () => {
    const rawLinks = readContentFile(CONTENT_FILES.socials).links;
    const preparedLinks = getSocialLinks();

    expect(preparedLinks.map((link) => link.id)).toEqual(rawLinks.map((link) => link.id));
    preparedLinks.forEach((link, index) => {
      const rawHref = rawLinks[index]?.href ?? "";
      expect(link.href).toBe(containsPlaceholder(rawHref) ? null : rawHref);
    });
  });
});

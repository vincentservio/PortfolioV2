import { render, screen, within } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { NavigationItem } from "@/lib/content/schemas";

import { isCurrentPath, PrimaryNavigation } from "./PrimaryNavigation";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

const NAVIGATION_ITEMS: NavigationItem[] = [
  { id: "overview", label: "Overview", href: "/" },
  { id: "projects", label: "Case Studies", href: "/projects" },
  { id: "demos", label: "Demos", href: "/demos" },
  { id: "writing", label: "Writing", href: "/writing" },
  { id: "resume", label: "Résumé", href: "/resume" },
];

function renderNavigationAt(pathname: string) {
  vi.mocked(usePathname).mockReturnValue(pathname);
  render(<PrimaryNavigation label="Primary" items={NAVIGATION_ITEMS} />);
  return within(screen.getByRole("navigation", { name: "Primary" }));
}

describe("PrimaryNavigation", () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReset();
  });

  it("renders every item as a link, in content order", () => {
    const navigation = renderNavigationAt("/");

    const links = navigation.getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual(
      NAVIGATION_ITEMS.map((item) => item.label),
    );
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      NAVIGATION_ITEMS.map((item) => item.href),
    );
  });

  it("marks only the current page with aria-current", () => {
    const navigation = renderNavigationAt("/projects");

    const currentLinks = navigation
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "page");

    expect(currentLinks.map((link) => link.textContent)).toEqual(["Case Studies"]);
  });

  it("keeps the section current on its child pages", () => {
    const navigation = renderNavigationAt("/projects/response-lab");

    expect(
      navigation.getByRole("link", { name: "Case Studies" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      navigation.getByRole("link", { name: "Overview" }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("hides the decorative icons, so each link is named by its label only", () => {
    const navigation = renderNavigationAt("/");

    for (const icon of navigation.getAllByRole("link").map((link) => link.querySelector("svg"))) {
      expect(icon?.getAttribute("aria-hidden")).toBe("true");
    }
  });
});

describe("isCurrentPath", () => {
  it.each([
    ["/", "/", true],
    ["/projects", "/", false],
    ["/projects", "/projects", true],
    ["/projects/response-lab", "/projects", true],
    ["/projects-archive", "/projects", false],
  ])("isCurrentPath(%j, %j) is %s", (pathname, href, expected) => {
    expect(isCurrentPath(pathname, href)).toBe(expected);
  });
});

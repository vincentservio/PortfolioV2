// Page routes, used by the navigation schema and every page that links to a
// project, demonstration or article.

// The single source of primary navigation routes. YAML controls each item's
// label and the order; the route is fixed by the item's id, so content cannot
// point "projects" at the wrong page. A new primary page needs an entry here.
export const PRIMARY_NAVIGATION_ROUTES = {
  overview: "/",
  projects: "/projects",
  demos: "/demos",
  writing: "/writing",
  resume: "/resume",
} as const;

/** The case study route for a project: /projects/<slug>. */
export function getProjectPath(slug: string): string {
  return `${PRIMARY_NAVIGATION_ROUTES.projects}/${slug}`;
}

/** The page for a recorded demonstration: /demos/<slug>. */
export function getDemoPath(slug: string): string {
  return `${PRIMARY_NAVIGATION_ROUTES.demos}/${slug}`;
}

/** The page for an article: /writing/<slug>. */
export function getArticlePath(slug: string): string {
  return `${PRIMARY_NAVIGATION_ROUTES.writing}/${slug}`;
}

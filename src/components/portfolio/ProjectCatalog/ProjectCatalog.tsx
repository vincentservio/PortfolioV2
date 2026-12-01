"use client";

// A client component only because the category filter is interactive. The
// cards themselves are rendered on the server and passed in as `card`, so no
// card markup or project data beyond slugs and category ids is hydrated here.

import { useState, type ReactNode } from "react";

import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import type { ProjectCategory } from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./ProjectCatalog.module.scss";

const PROJECTS_HEADING_ID = "catalog-projects-heading";

export interface CatalogEntry {
  slug: string;
  categoryIds: string[];
  /** The rendered project card. */
  card: ReactNode;
}

interface ProjectCatalogProps {
  filterLabel: string;
  allCategoriesLabel: string;
  emptyState: string;
  /** The h2 above the project grid. */
  projectsTitle: string;
  /** Only categories that at least one project uses. */
  categories: ProjectCategory[];
  featuredEntry: CatalogEntry;
  entries: CatalogEntry[];
}

/** Category filter buttons above the featured project and the project grid. */
export function ProjectCatalog({
  filterLabel,
  allCategoriesLabel,
  emptyState,
  projectsTitle,
  categories,
  featuredEntry,
  entries,
}: ProjectCatalogProps) {
  // null means "All": every project is shown.
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  function isShown(entry: CatalogEntry) {
    return selectedCategoryId === null || entry.categoryIds.includes(selectedCategoryId);
  }

  const isFeaturedShown = isShown(featuredEntry);
  const shownEntries = entries.filter(isShown);
  const filterOptions = [{ id: null, label: allCategoriesLabel }, ...categories];

  return (
    <div className={styles.catalog}>
      <div role="group" aria-label={filterLabel} className={styles.filters}>
        {filterOptions.map((option) => {
          const isSelected = option.id === selectedCategoryId;
          return (
            <button
              key={option.id ?? "all"}
              type="button"
              aria-pressed={isSelected}
              className={joinClassNames(styles.filter, isSelected && styles.isSelected)}
              onClick={() => setSelectedCategoryId(option.id)}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {isFeaturedShown ? featuredEntry.card : null}

      {/* The grid has its own h2, so the project cards' h3 headings always sit
          under an h2, even when a filter hides the featured project's h2. */}
      {shownEntries.length > 0 ? (
        <section aria-labelledby={PROJECTS_HEADING_ID}>
          <SectionHeading id={PROJECTS_HEADING_ID} title={projectsTitle} />
          <ul className={styles.grid}>
            {shownEntries.map((entry) => (
              <li key={entry.slug} className={styles.gridItem}>
                {entry.card}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {!isFeaturedShown && shownEntries.length === 0 ? (
        <p className={styles.emptyState}>{emptyState}</p>
      ) : null}
    </div>
  );
}

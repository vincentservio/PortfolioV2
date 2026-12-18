import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./TableOfContents.module.scss";

const TITLE_ID = "table-of-contents-title";

export interface TableOfContentsEntry {
  /** The id of the heading or section the entry links to. */
  id: string;
  label: string;
}

export type TableOfContentsVariant = "panel" | "row";

// The default look is the base classes, so "panel" adds no modifier.
const VARIANT_CLASS_NAMES: Record<TableOfContentsVariant, string | undefined> = {
  panel: undefined,
  row: styles.row,
};

interface TableOfContentsProps {
  title: string;
  entries: TableOfContentsEntry[];
  /**
   * "panel" (default): a boxed list beside a long read. "row": one compact,
   * wrapping line of links after the title, as under the résumé introduction.
   */
  variant?: TableOfContentsVariant;
  /** Placement only, such as hiding the row where the page does not need it. */
  className?: string;
}

/** In-page links to each section. Native anchors: no scroll tracking or JavaScript. */
export function TableOfContents({
  title,
  entries,
  variant = "panel",
  className,
}: TableOfContentsProps) {
  if (entries.length === 0) return null;

  return (
    <nav
      aria-labelledby={TITLE_ID}
      className={joinClassNames(styles.tableOfContents, VARIANT_CLASS_NAMES[variant], className)}
    >
      <p id={TITLE_ID} className={styles.title}>
        {title}
      </p>
      <ol className={styles.list}>
        {entries.map((entry) => (
          <li key={entry.id}>
            <a href={`#${entry.id}`} className={styles.link}>
              {entry.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

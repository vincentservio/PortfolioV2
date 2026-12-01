import styles from "./TableOfContents.module.scss";

const TITLE_ID = "table-of-contents-title";

export interface TableOfContentsEntry {
  /** The id of the heading the entry links to. */
  id: string;
  label: string;
}

interface TableOfContentsProps {
  title: string;
  entries: TableOfContentsEntry[];
}

/** In-page links to each section. Native anchors: no scroll tracking or JavaScript. */
export function TableOfContents({ title, entries }: TableOfContentsProps) {
  if (entries.length === 0) return null;

  return (
    <nav aria-labelledby={TITLE_ID} className={styles.tableOfContents}>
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

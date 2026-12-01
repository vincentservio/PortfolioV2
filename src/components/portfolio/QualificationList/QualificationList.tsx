import styles from "./QualificationList.module.scss";

export interface Qualification {
  id: string;
  /** The degree or certification name. */
  title: string;
  /** The institution or issuer. */
  source: string;
  /** A year or month, already formatted for display. */
  date?: string;
  description?: string;
  /** A public page that verifies a credential. */
  link?: { href: string; label: string };
}

interface QualificationListProps {
  items: Qualification[];
}

/** Education or certification records: what, from whom, when. Used for both résumé sections. */
export function QualificationList({ items }: QualificationListProps) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={styles.item}>
          <h3 className={styles.title}>{item.title}</h3>
          <p className={styles.source}>
            <span>{item.source}</span>
            {item.date ? <span className={styles.date}>{item.date}</span> : null}
          </p>
          {item.description ? <p className={styles.description}>{item.description}</p> : null}
          {item.link ? (
            <a href={item.link.href} className={styles.link}>
              {item.link.label}
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

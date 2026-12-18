import { PracticeIllustration } from "@/components/portfolio/PracticeIllustration/PracticeIllustration";
import type { PracticeIllustration as IllustrationName, ResumeIcon } from "@/lib/content/schemas";

import styles from "./PracticeGroup.module.scss";

interface PracticeGroupProps {
  title: string;
  summary?: string;
  /** Supporting terms (related practices), shown in one quiet line. */
  terms: string[];
  /** The accessible name of the list of terms. */
  termsLabel: string;
  illustration: IllustrationName;
  icon?: ResumeIcon;
}

/**
 * One row of an Engineering practices topic: the title, the optional summary and
 * supporting terms on the left, a small line drawing on the right. Each row
 * shows only what it has; no card, pill or number of its own.
 */
export function PracticeGroup({
  title,
  summary,
  terms,
  termsLabel,
  illustration,
  icon,
}: PracticeGroupProps) {
  return (
    <div className={styles.group}>
      <div className={styles.text}>
        <h3 className={styles.title}>{title}</h3>
        {summary ? <p className={styles.summary}>{summary}</p> : null}
        {terms.length > 0 ? (
          <ul aria-label={termsLabel} className={styles.terms}>
            {/* The schema rejects a term repeated within a group, so each is a stable key. */}
            {terms.map((term) => (
              <li key={term} className={styles.term}>
                {term}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className={styles.art}>
        <PracticeIllustration scene={illustration} icon={icon} />
      </div>
    </div>
  );
}

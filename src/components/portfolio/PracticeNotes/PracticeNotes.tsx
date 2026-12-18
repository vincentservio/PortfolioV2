import { ResumeIcon } from "@/components/portfolio/ResumeIcon/ResumeIcon";
import { Tag } from "@/components/ui/Tag/Tag";
import type { Practice } from "@/lib/content/schemas";

import styles from "./PracticeNotes.module.scss";

interface PracticeNotesProps {
  /** The accessible name of the list, usually its category label. */
  label: string;
  practices: Practice[];
  /** The accessible name of each note's list of related practices. */
  tagsLabel: string;
}

/**
 * Engineering practice notes, one editorial column: a small icon and title,
 * the optional description of how the practice was applied, and optional
 * related practices as small labels. Each note shows only what it has.
 */
export function PracticeNotes({ label, practices, tagsLabel }: PracticeNotesProps) {
  return (
    <ul aria-label={label} className={styles.notes}>
      {practices.map((practice) => (
        <li key={practice.id} className={styles.note}>
          <h3 className={styles.title}>
            {practice.icon ? <ResumeIcon name={practice.icon} className={styles.icon} /> : null}
            {practice.title}
          </h3>
          {practice.description ? (
            <p className={styles.description}>{practice.description}</p>
          ) : null}
          {practice.tags ? (
            <ul aria-label={tagsLabel} className={styles.tags}>
              {practice.tags.map((tag) => (
                <li key={tag}>
                  <Tag variant="compact">{tag}</Tag>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

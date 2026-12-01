import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import styles from "./SectionHeading.module.scss";

interface SectionHeadingProps {
  title: string;
  /** Pass the same id to the section's aria-labelledby. */
  id?: string;
  description?: string;
  /** h2 for page sections (default), h3 for sections nested inside them. */
  level?: 2 | 3;
  /** Optional decorative icon shown before the title. */
  icon?: LucideIcon;
  /** Optional element shown beside the heading, such as a ButtonLink or a short note. */
  action?: ReactNode;
}

/** The heading at the top of a page section. Pages own the single h1 (see PageHeader). */
export function SectionHeading({
  title,
  id,
  description,
  level = 2,
  icon: Icon,
  action,
}: SectionHeadingProps) {
  const Heading = level === 3 ? "h3" : "h2";

  return (
    <div className={styles.sectionHeading}>
      <div className={styles.text}>
        <div className={styles.titleRow}>
          {Icon ? <Icon className={styles.icon} size={22} /> : null}
          <Heading id={id} className={styles.title}>
            {title}
          </Heading>
        </div>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}

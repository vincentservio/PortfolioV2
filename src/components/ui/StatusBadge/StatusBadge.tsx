import { Tag } from "@/components/ui/Tag/Tag";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./StatusBadge.module.scss";

export type StatusTone = "success" | "info" | "warning" | "error" | "neutral";

interface StatusBadgeProps {
  tone: StatusTone;
  /** The status text from content, e.g. "Completed". It is always shown, so color is never the only signal. */
  children: string;
}

/** A Tag with a colored indicator dot that reflects the status tone. */
export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <Tag className={styles.statusBadge}>
      <span className={joinClassNames(styles.indicator, styles[tone])} aria-hidden="true" />
      {children}
    </Tag>
  );
}

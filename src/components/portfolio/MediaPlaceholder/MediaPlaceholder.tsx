import type { LucideIcon } from "lucide-react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./MediaPlaceholder.module.scss";

interface MediaPlaceholderProps {
  icon: LucideIcon;
  /** What is missing, from content, e.g. "This recording has not been made yet." */
  message: string;
  /** "large" for a page's main media area, "small" for a card preview. */
  size?: "large" | "small";
  /** Lets a container size it, e.g. to fill a frame instead of keeping 16:9. */
  className?: string;
}

/**
 * Stands in for media that does not exist yet. It keeps the media's 16:9 space
 * and says plainly what is missing. It is not a player and has no controls.
 */
export function MediaPlaceholder({
  icon: Icon,
  message,
  size = "large",
  className,
}: MediaPlaceholderProps) {
  return (
    <div className={joinClassNames(styles.mediaPlaceholder, styles[size], className)}>
      <Icon className={styles.icon} size={size === "large" ? 28 : 22} />
      <p>{message}</p>
    </div>
  );
}

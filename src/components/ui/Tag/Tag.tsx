import type { ReactNode } from "react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./Tag.module.scss";

export type TagVariant = "default" | "compact";

// The default look is the base .tag class, so "default" adds no modifier.
const VARIANT_CLASS_NAMES: Record<TagVariant, string | undefined> = {
  default: undefined,
  compact: styles.compact,
};

interface TagProps {
  children: ReactNode;
  /** "compact": a smaller, blue-tinted label for secondary information (practice notes). */
  variant?: TagVariant;
  className?: string;
}

/** A compact, non-interactive label such as a technology or category. */
export function Tag({ children, variant = "default", className }: TagProps) {
  return (
    <span className={joinClassNames(styles.tag, VARIANT_CLASS_NAMES[variant], className)}>
      {children}
    </span>
  );
}

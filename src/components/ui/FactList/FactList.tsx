import type { ReactNode } from "react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./FactList.module.scss";

export type FactListLayout = "rows" | "inline" | "stacked";

const LAYOUT_CLASS_NAMES: Record<FactListLayout, string | undefined> = {
  rows: styles.rows,
  inline: styles.inline,
  stacked: styles.stacked,
};

interface FactListProps {
  /** FactItem elements. */
  children: ReactNode;
  /**
   * rows: one row per fact, its name in a fixed column, then its values.
   * inline: the facts side by side, wrapping as needed.
   * stacked: each name above its values, for a narrow column.
   */
  layout?: FactListLayout;
  className?: string;
}

/** A description list of named facts, such as a project's technologies or a recording's date. */
export function FactList({ children, layout = "rows", className }: FactListProps) {
  return (
    <dl className={joinClassNames(styles.factList, LAYOUT_CLASS_NAMES[layout], className)}>
      {children}
    </dl>
  );
}

interface FactItemProps {
  /** The visible name of the fact. */
  term: string;
  /** One or more dd elements: the values. */
  children: ReactNode;
}

/** One fact: its name (dt) and its values (the dd children). */
export function FactItem({ term, children }: FactItemProps) {
  return (
    <div className={styles.fact}>
      <dt className={styles.term}>{term}</dt>
      {children}
    </div>
  );
}

import type { ReactNode } from "react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./BentoGrid.module.scss";

interface BentoGridProps {
  children: ReactNode;
  className?: string;
}

/**
 * A responsive grid: 1 column on mobile, 6 on tablet, 12 on desktop. Children
 * span the full width unless the page's stylesheet places them, for example
 * `@media (min-width: vars.$desktop) { .featured { grid-column: span 8; } }`.
 */
export function BentoGrid({ children, className }: BentoGridProps) {
  return <div className={joinClassNames(styles.bentoGrid, className)}>{children}</div>;
}

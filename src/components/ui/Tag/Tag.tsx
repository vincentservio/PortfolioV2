import type { ReactNode } from "react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./Tag.module.scss";

interface TagProps {
  children: ReactNode;
  className?: string;
}

/** A compact, non-interactive label such as a technology or category. */
export function Tag({ children, className }: TagProps) {
  return <span className={joinClassNames(styles.tag, className)}>{children}</span>;
}

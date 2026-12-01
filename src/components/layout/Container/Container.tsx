import type { ReactNode } from "react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./Container.module.scss";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/** Centers content at the shared maximum width with responsive side padding. */
export function Container({ children, className }: ContainerProps) {
  return <div className={joinClassNames(styles.container, className)}>{children}</div>;
}

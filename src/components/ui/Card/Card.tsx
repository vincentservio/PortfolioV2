import type { ReactNode } from "react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./Card.module.scss";

export type CardVariant = "default" | "elevated" | "featured" | "tinted";

// The default look is the base .card class, so "default" adds no modifier.
const VARIANT_CLASS_NAMES: Record<CardVariant, string | undefined> = {
  default: undefined,
  elevated: styles.elevated,
  featured: styles.featured,
  tinted: styles.tinted,
};

interface CardProps {
  children: ReactNode;
  variant?: CardVariant;
  /** The element to render. Use article or section when the card is a self-contained unit. */
  as?: "div" | "article" | "section" | "li";
  className?: string;
  /** A stable id, so the card can be linked to (such as an in-page link target). */
  id?: string;
  /** Names a section card by its visible heading. Prefer this to aria-label. */
  "aria-labelledby"?: string;
  /** Names a section card that has no visible heading. The text comes from content. */
  "aria-label"?: string;
}

/** A surface for composed content. It knows nothing about what it contains. */
export function Card({
  children,
  variant = "default",
  as: Element = "div",
  className,
  id,
  "aria-labelledby": labelledBy,
  "aria-label": label,
}: CardProps) {
  return (
    <Element
      id={id}
      className={joinClassNames(styles.card, VARIANT_CLASS_NAMES[variant], className)}
      aria-labelledby={labelledBy}
      aria-label={label}
    >
      {children}
    </Element>
  );
}

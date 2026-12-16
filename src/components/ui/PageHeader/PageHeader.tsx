import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";

import styles from "./PageHeader.module.scss";

interface PageHeaderProps {
  title: string;
  description: string;
  /** Optional short label above the title, such as "Case studies" (shown in small capitals). */
  sectionLabel?: string;
  /** Optional small elements above the title, such as StatusBadges. They wrap as a row. */
  eyebrow?: ReactNode;
  /** Optional link back to the parent page, shown first ("All case studies"). */
  backAction?: { href: string; label: string };
}

/**
 * The introduction of a secondary page. It renders the page's only h1.
 * Its bottom padding can be reduced by a page that sets --page-header-padding-end
 * (the detail pages do, so their first block sits closer to the summary).
 */
export function PageHeader({
  title,
  description,
  sectionLabel,
  eyebrow,
  backAction,
}: PageHeaderProps) {
  const hasLabels = Boolean(sectionLabel || eyebrow);
  return (
    <header className={styles.pageHeader}>
      {backAction || hasLabels ? (
        <div className={styles.eyebrow}>
          {backAction ? (
            <ButtonLink href={backAction.href} variant="link">
              <ArrowLeft size={16} />
              {backAction.label}
            </ButtonLink>
          ) : null}
          {hasLabels ? (
            <div className={styles.labels}>
              {sectionLabel ? <p className={styles.sectionLabel}>{sectionLabel}</p> : null}
              {eyebrow}
            </div>
          ) : null}
        </div>
      ) : null}
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
    </header>
  );
}

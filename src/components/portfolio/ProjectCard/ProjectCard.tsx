import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Card } from "@/components/ui/Card/Card";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge/StatusBadge";
import { Tag } from "@/components/ui/Tag/Tag";
import type { ProjectStatus } from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./ProjectCard.module.scss";

/** How each project status is shown as a StatusBadge. Shared with the case study page. */
export const PROJECT_STATUS_TONES: Record<ProjectStatus, StatusTone> = {
  planned: "neutral",
  inDevelopment: "info",
  completed: "success",
};

interface ProjectCardProps {
  name: string;
  summary: string;
  status: ProjectStatus;
  /** The status text from content, so status is never shown by color alone. */
  statusLabel: string;
  technologies: string[];
  technologiesLabel: string;
  href: string;
  className?: string;
}

/**
 * A compact project summary. The project name is the link; it stretches over the
 * whole card, so the card is one large target with one clear accessible name.
 */
export function ProjectCard({
  name,
  summary,
  status,
  statusLabel,
  technologies,
  technologiesLabel,
  href,
  className,
}: ProjectCardProps) {
  return (
    <Card as="article" className={joinClassNames(styles.projectCard, className)}>
      {/* The name and badge wrap within their group; the arrow keeps its own column,
          so it never ends up alone on a line. */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3 className={styles.name}>
            <Link href={href} className={styles.link}>
              {name}
            </Link>
          </h3>
          <StatusBadge tone={PROJECT_STATUS_TONES[status]}>{statusLabel}</StatusBadge>
        </div>
        <span className={styles.arrow}>
          <ArrowRight size={16} />
        </span>
      </div>
      <p className={styles.summary}>{summary}</p>
      {technologies.length > 0 ? (
        <ul aria-label={technologiesLabel} className={styles.technologies}>
          {technologies.map((technology) => (
            <li key={technology}>
              <Tag>{technology}</Tag>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}

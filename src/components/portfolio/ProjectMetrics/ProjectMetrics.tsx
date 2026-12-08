import {
  BadgeCheck,
  CodeXml,
  FlaskConical,
  Gauge,
  Layers,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/Card/Card";
import type { Metric, MetricIcon } from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./ProjectMetrics.module.scss";

// Content picks an icon by name; the drawing belongs to presentation.
const METRIC_ICONS: Record<MetricIcon, LucideIcon> = {
  tests: CodeXml,
  scale: Layers,
  speed: Zap,
  coverage: FlaskConical,
  quality: Gauge,
};

interface ProjectMetricsProps {
  /** The accessible name of the section, which has no visible heading. */
  label: string;
  /** The text that marks a verified metric, so verification is never shown by color alone. */
  verifiedLabel: string;
  metrics: Metric[];
  /**
   * true (default): the grid sits in a card, as on case study pages.
   * false: the grid is open on the page background, as in the overview hero.
   */
  framed?: boolean;
  className?: string;
}

/**
 * A grid of engineering metrics separated by thin dividers. Only a metric the
 * owner marked verified shows the verified label; it links to the evidence when
 * the evidence is public.
 */
export function ProjectMetrics({
  label,
  verifiedLabel,
  metrics,
  framed = true,
  className,
}: ProjectMetricsProps) {
  const grid = (
    <ul className={styles.grid}>
      {metrics.map((metric) => {
        const Icon = METRIC_ICONS[metric.icon];
        const isVerified = metric.claimStatus === "verified";
        // A check badge beside the value. The label is its accessible name and its
        // tooltip, so the badge takes no extra space in the compact grid.
        const verifiedBadge = (
          <>
            <BadgeCheck size={18} />
            <span className={styles.verifiedText}>{verifiedLabel}</span>
          </>
        );

        return (
          <li key={metric.id} className={styles.tile}>
            <Icon className={styles.icon} size={26} strokeWidth={1.75} />
            <p className={styles.value}>{metric.value}</p>
            <p className={styles.label}>{metric.label}</p>
            {isVerified && metric.evidenceUrl ? (
              <a href={metric.evidenceUrl} className={styles.evidence} title={verifiedLabel}>
                {verifiedBadge}
              </a>
            ) : null}
            {isVerified && !metric.evidenceUrl ? (
              <p className={styles.verified} title={verifiedLabel}>
                {verifiedBadge}
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );

  if (!framed) {
    return (
      <section aria-label={label} className={joinClassNames(styles.open, className)}>
        {grid}
      </section>
    );
  }
  return (
    <Card as="section" aria-label={label} className={className}>
      {grid}
    </Card>
  );
}

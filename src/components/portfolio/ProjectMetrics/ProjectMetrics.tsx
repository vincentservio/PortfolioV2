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
  /** The accessible name of the card, which has no visible heading. */
  label: string;
  /** The text that marks a verified metric, so verification is never shown by color alone. */
  verifiedLabel: string;
  metrics: Metric[];
  className?: string;
}

/**
 * A grid of engineering metric tiles. Only a metric the owner marked verified
 * shows the verified label; it links to the evidence when the evidence is public.
 */
export function ProjectMetrics({ label, verifiedLabel, metrics, className }: ProjectMetricsProps) {
  return (
    <Card as="section" aria-label={label} className={className}>
      <ul className={styles.grid}>
        {metrics.map((metric) => {
          const Icon = METRIC_ICONS[metric.icon];
          const isVerified = metric.claimStatus === "verified";
          const verifiedBadge = (
            <>
              <BadgeCheck size={14} />
              {verifiedLabel}
            </>
          );

          return (
            <li key={metric.id} className={styles.tile}>
              <Icon className={styles.icon} size={22} />
              <p className={styles.value}>{metric.value}</p>
              <p className={styles.label}>{metric.label}</p>
              {isVerified && metric.evidenceUrl ? (
                <a href={metric.evidenceUrl} className={styles.evidence}>
                  {verifiedBadge}
                </a>
              ) : null}
              {isVerified && !metric.evidenceUrl ? (
                <p className={styles.verified}>{verifiedBadge}</p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

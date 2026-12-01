import { VideoOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { MediaPlaceholder } from "@/components/portfolio/MediaPlaceholder/MediaPlaceholder";
import { Card } from "@/components/ui/Card/Card";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge/StatusBadge";
import type { DemoAvailability } from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./DemoCard.module.scss";

/** The badge tone for each availability, shared with the demonstration page. */
export const DEMO_AVAILABILITY_TONES: Record<DemoAvailability, StatusTone> = {
  available: "success",
  planned: "neutral",
};

interface DemoCardProps {
  title: string;
  summary: string;
  href: string;
  projectName: string;
  availability: DemoAvailability;
  labels: {
    project: string;
    duration: string;
    /** The availability as text, so it is never shown by color alone. */
    availability: string;
    /** Shown in the preview area when there is no poster image. */
    noPreview: string;
  };
  /** A still frame from the recording, if there is one. Never a video. */
  posterSrc?: string;
  duration?: string;
  /** h2 in the catalog; h3 where the cards sit under a section heading. */
  headingLevel?: 2 | 3;
  className?: string;
}

/**
 * A recorded demonstration in the catalog. The title is a stretched link over
 * the whole card. Only a poster image is loaded here, never the recording.
 */
export function DemoCard({
  title,
  summary,
  href,
  projectName,
  availability,
  labels,
  posterSrc,
  duration,
  headingLevel = 2,
  className,
}: DemoCardProps) {
  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <Card as="article" className={joinClassNames(styles.demoCard, className)}>
      {posterSrc ? (
        <Image
          src={posterSrc}
          alt=""
          width={1280}
          height={720}
          unoptimized
          className={styles.poster}
        />
      ) : (
        <MediaPlaceholder icon={VideoOff} message={labels.noPreview} size="small" />
      )}
      <div className={styles.header}>
        <Heading className={styles.title}>
          <Link href={href} className={styles.link}>
            {title}
          </Link>
        </Heading>
        <StatusBadge tone={DEMO_AVAILABILITY_TONES[availability]}>
          {labels.availability}
        </StatusBadge>
      </div>
      <p className={styles.summary}>{summary}</p>
      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt>{labels.project}</dt>
          <dd>{projectName}</dd>
        </div>
        {duration ? (
          <div className={styles.fact}>
            <dt>{labels.duration}</dt>
            <dd>{duration}</dd>
          </div>
        ) : null}
      </dl>
    </Card>
  );
}

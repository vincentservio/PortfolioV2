import { ArrowRight, BriefcaseBusiness } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { joinClassNames } from "@/lib/joinClassNames";
import styles from "./ExperienceTimeline.module.scss";

const HEADING_ID = "experience-heading";

/** One position as the compact timeline shows it. The route formats the dates into `period`. */
export interface TimelinePosition {
  id: string;
  role: string;
  organization: string;
  period: string;
  summary: string;
}

interface ExperienceTimelineProps {
  title: string;
  /** An optional total such as "5+ years", shown beside the heading. */
  totalExperience?: string;
  positions: TimelinePosition[];
  action: { label: string; href: string };
  className?: string;
}

/** Professional positions as a vertical timeline, most recent first. */
export function ExperienceTimeline({
  title,
  totalExperience,
  positions,
  action,
  className,
}: ExperienceTimelineProps) {
  return (
    <Card
      as="section"
      aria-labelledby={HEADING_ID}
      className={joinClassNames(styles.card, className)}
    >
      <SectionHeading
        id={HEADING_ID}
        title={title}
        icon={BriefcaseBusiness}
        action={
          totalExperience ? <p className={styles.totalExperience}>{totalExperience}</p> : null
        }
      />
      <ol className={styles.timeline}>
        {positions.map((position) => (
          <li key={position.id} className={styles.position}>
            <h3 className={styles.role}>{position.role}</h3>
            <p className={styles.meta}>
              <span>{position.organization}</span>
              <span aria-hidden="true">·</span>
              <span>{position.period}</span>
            </p>
            <p className={styles.summary}>{position.summary}</p>
          </li>
        ))}
      </ol>
      {/* At the bottom of the card, which grows to the height of the column beside it. */}
      <ButtonLink href={action.href} variant="link" className={styles.action}>
        {action.label}
        <ArrowRight size={16} />
      </ButtonLink>
    </Card>
  );
}

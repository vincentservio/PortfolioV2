import { Star } from "lucide-react";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card/Card";
import { Tag } from "@/components/ui/Tag/Tag";

import styles from "./FeaturedProject.module.scss";

const HEADING_ID = "featured-project-heading";

interface FeaturedProjectProps {
  eyebrow: string;
  name: string;
  summary: string;
  technologies: string[];
  technologiesLabel: string;
  /** The calls to action, such as ButtonLinks. */
  actions: ReactNode;
  /** An optional visual beside the text, such as an illustrative example. */
  preview?: ReactNode;
  className?: string;
}

/** The large, gradient-bordered card for the one featured project. */
export function FeaturedProject({
  eyebrow,
  name,
  summary,
  technologies,
  technologiesLabel,
  actions,
  preview,
  className,
}: FeaturedProjectProps) {
  return (
    <Card as="section" variant="featured" aria-labelledby={HEADING_ID} className={className}>
      <div className={styles.layout}>
        <div className={styles.text}>
          <p className={styles.eyebrow}>
            <Star className={styles.eyebrowIcon} size={16} />
            {eyebrow}
          </p>
          <h2 id={HEADING_ID} className={styles.name}>
            {name}
          </h2>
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
          <div className={styles.actions}>{actions}</div>
        </div>
        {preview ? <div className={styles.preview}>{preview}</div> : null}
      </div>
    </Card>
  );
}

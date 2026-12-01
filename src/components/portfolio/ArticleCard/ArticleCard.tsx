import Link from "next/link";

import { Card } from "@/components/ui/Card/Card";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge/StatusBadge";
import { Tag } from "@/components/ui/Tag/Tag";
import type { ArticleStatus } from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./ArticleCard.module.scss";

/** The badge tone for each status, shared with the article page. */
export const ARTICLE_STATUS_TONES: Record<ArticleStatus, StatusTone> = {
  draft: "warning",
  published: "success",
};

interface ArticleCardProps {
  title: string;
  summary: string;
  href: string;
  status: ArticleStatus;
  /** Topic labels, already resolved from their ids. */
  topics: string[];
  labels: {
    /** The status as text, so a draft is never shown by color alone. */
    status: string;
    topics: string;
    publishedOn: string;
  };
  /** Only a real publication date. Never invented. */
  publishedOn?: string;
  /** "featured" is the catalog's lead article, on the gradient-bordered surface. */
  variant?: "default" | "featured";
  /** h2 for the featured article; h3 where cards sit under a section heading. */
  headingLevel?: 2 | 3;
  /** Small text above the title, such as "Featured article". */
  eyebrow?: string;
  className?: string;
}

/**
 * An article summary with a link to the article. Typography only: no images.
 * The title is a stretched link over the whole card.
 */
export function ArticleCard({
  title,
  summary,
  href,
  status,
  topics,
  labels,
  publishedOn,
  variant = "default",
  headingLevel = 3,
  eyebrow,
  className,
}: ArticleCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const isFeatured = variant === "featured";

  return (
    <Card
      as="article"
      variant={isFeatured ? "featured" : "default"}
      className={joinClassNames(styles.articleCard, isFeatured && styles.featured, className)}
    >
      {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
      <Heading className={styles.title}>
        <Link href={href} className={styles.link}>
          {title}
        </Link>
      </Heading>
      <p className={styles.summary}>{summary}</p>
      <div className={styles.footer}>
        <StatusBadge tone={ARTICLE_STATUS_TONES[status]}>{labels.status}</StatusBadge>
        {publishedOn ? (
          <p className={styles.date}>
            {labels.publishedOn} <time dateTime={publishedOn}>{publishedOn}</time>
          </p>
        ) : null}
        <ul aria-label={labels.topics} className={styles.topics}>
          {topics.map((topic) => (
            <li key={topic}>
              <Tag>{topic}</Tag>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

import type { Metadata } from "next";

import { ArticleCard } from "@/components/portfolio/ArticleCard/ArticleCard";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { getArticles, getWritingCopy } from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getArticlePath, type Article } from "@/lib/content/schemas";

import styles from "./page.module.scss";

const MORE_ARTICLES_HEADING_ID = "more-articles-heading";

export function generateMetadata(): Metadata {
  const { catalog } = getWritingCopy();
  return { title: catalog.title, description: catalog.description };
}

// The technical writing catalog: the featured article, then the others. No
// topic filter: with three articles, topic labels on each card are enough.
export default function WritingPage() {
  const copy = getWritingCopy();
  const { topics, featuredArticle, additionalArticles } = formatContentForDisplay(getArticles());
  const topicLabels = new Map(topics.map((topic) => [topic.id, topic.label]));

  function getCardProps(article: Article) {
    return {
      title: article.title,
      summary: article.summary,
      href: getArticlePath(article.slug),
      status: article.status,
      topics: article.topics.map((topicId) => topicLabels.get(topicId) ?? topicId),
      labels: {
        status: copy.statusLabels[article.status],
        topics: copy.topicsLabel,
        publishedOn: copy.publishedOnLabel,
      },
      publishedOn: article.publishedOn,
    };
  }

  return (
    <div className={styles.page}>
      <PageHeader
        sectionLabel={copy.catalog.eyebrow}
        title={copy.catalog.title}
        description={copy.catalog.description}
      />

      <ArticleCard
        {...getCardProps(featuredArticle)}
        variant="featured"
        headingLevel={2}
        eyebrow={copy.catalog.featuredEyebrow}
      />

      {additionalArticles.length > 0 ? (
        <section aria-labelledby={MORE_ARTICLES_HEADING_ID}>
          <SectionHeading id={MORE_ARTICLES_HEADING_ID} title={copy.catalog.moreArticlesTitle} />
          <ul className={styles.grid}>
            {additionalArticles.map((article) => (
              <li key={article.slug} className={styles.gridItem}>
                <ArticleCard {...getCardProps(article)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

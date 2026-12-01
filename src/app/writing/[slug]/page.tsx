import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticleLayout } from "@/components/layout/ArticleLayout/ArticleLayout";
import { ARTICLE_STATUS_TONES, ArticleCard } from "@/components/portfolio/ArticleCard/ArticleCard";
import { MarkdownArticle } from "@/components/portfolio/MarkdownArticle/MarkdownArticle";
import { TableOfContents } from "@/components/portfolio/TableOfContents/TableOfContents";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { FactItem, FactList } from "@/components/ui/FactList/FactList";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { StatusBadge } from "@/components/ui/StatusBadge/StatusBadge";
import { Tag } from "@/components/ui/Tag/Tag";
import {
  getArticle,
  getArticleBody,
  getArticles,
  getCommonCopy,
  getProject,
  getWritingCopy,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getArticlePath, getProjectPath } from "@/lib/content/schemas";

import styles from "./page.module.scss";

const RELATED_HEADING_ID = "related-articles-heading";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

// Static export: one page per article, generated at build time. Any other slug
// is a 404 rather than a page rendered on request.
export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles().articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  const { title, summary } = formatContentForDisplay(article);
  return { title, description: summary };
}

// One technical article: header and metadata, the Markdown body with a table
// of contents, then the related case study and related articles.
export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const storedArticle = getArticle(slug);
  if (!storedArticle) notFound();

  const article = formatContentForDisplay(storedArticle);
  const copy = getWritingCopy();
  const { longForm } = getCommonCopy();
  const { topics, articles } = formatContentForDisplay(getArticles());
  const body = getArticleBody(slug);
  const isDraft = article.status === "draft";
  const topicLabels = new Map(topics.map((topic) => [topic.id, topic.label]));
  // The schema check in pnpm content:validate guarantees the project exists.
  const project = article.project ? getProject(article.project) : undefined;
  const relatedArticles = articles.filter((other) =>
    (article.relatedArticles ?? []).includes(other.slug),
  );

  return (
    <div className={styles.page}>
      <PageHeader
        title={article.title}
        description={article.summary}
        backAction={copy.article.backAction}
        eyebrow={
          <StatusBadge tone={ARTICLE_STATUS_TONES[article.status]}>
            {copy.statusLabels[article.status]}
          </StatusBadge>
        }
      />

      {/* The facts and the draft notice are the introduction: first on a phone,
          and from $desktopLarge the top of the reading column, with the table of
          contents beside them from the top. */}
      <ArticleLayout
        introduction={
          <div className={styles.introduction}>
            <FactList>
              <FactItem term={copy.topicsLabel}>
                {article.topics.map((topicId) => (
                  <dd key={topicId}>
                    <Tag>{topicLabels.get(topicId) ?? topicId}</Tag>
                  </dd>
                ))}
              </FactItem>
              {article.publishedOn ? (
                <FactItem term={copy.publishedOnLabel}>
                  <dd>
                    <time dateTime={article.publishedOn}>{article.publishedOn}</time>
                  </dd>
                </FactItem>
              ) : null}
              {article.updatedOn ? (
                <FactItem term={copy.updatedOnLabel}>
                  <dd>
                    <time dateTime={article.updatedOn}>{article.updatedOn}</time>
                  </dd>
                </FactItem>
              ) : null}
              {project ? (
                <FactItem term={copy.projectLabel}>
                  <dd>{project.name}</dd>
                </FactItem>
              ) : null}
            </FactList>
            {isDraft ? <p className={styles.draftNotice}>{copy.article.draftNotice}</p> : null}
          </div>
        }
        tableOfContents={
          <TableOfContents
            title={longForm.tableOfContentsLabel}
            entries={body.headings.map((heading) => ({ id: heading.id, label: heading.text }))}
          />
        }
      >
        <MarkdownArticle
          markdown={body.markdown}
          draftLabel={longForm.draftParagraphLabel}
          codeBlockLabel={longForm.codeBlockLabel}
        />

        {project ? (
          <ButtonLink
            href={getProjectPath(project.slug)}
            variant="secondary"
            className={styles.caseStudy}
          >
            {copy.article.caseStudyLabel}
            <ArrowRight size={16} />
          </ButtonLink>
        ) : null}

        {relatedArticles.length > 0 ? (
          <section aria-labelledby={RELATED_HEADING_ID}>
            <SectionHeading id={RELATED_HEADING_ID} title={copy.article.relatedArticlesTitle} />
            <ul className={styles.related}>
              {relatedArticles.map((related) => (
                <li key={related.slug} className={styles.relatedItem}>
                  <ArticleCard
                    title={related.title}
                    summary={related.summary}
                    href={getArticlePath(related.slug)}
                    status={related.status}
                    topics={related.topics.map((topicId) => topicLabels.get(topicId) ?? topicId)}
                    labels={{
                      status: copy.statusLabels[related.status],
                      topics: copy.topicsLabel,
                      publishedOn: copy.publishedOnLabel,
                    }}
                    publishedOn={related.publishedOn}
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </ArticleLayout>
    </div>
  );
}

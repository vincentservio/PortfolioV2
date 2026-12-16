import { z } from "zod";

import { findDuplicates, identifier, linkAction, requiredText } from "./shared";

// Technical articles (BUILD_ORDER_06). The body of each article is Markdown in
// content/articles/<slug>.md; this record is the one source of its metadata.
export const ARTICLE_STATUSES = ["draft", "published"] as const;

const articleSchema = z
  .strictObject({
    slug: identifier,
    title: requiredText,
    summary: requiredText,
    // Topic ids from the topics list in the same file.
    topics: z.array(identifier).min(1),
    status: z.enum(ARTICLE_STATUSES),
    isFeatured: z.boolean().default(false),
    // Optional: the slug of the project this article is about (content/data/projects.yaml).
    project: identifier.optional(),
    // Optional: slugs of other articles to suggest at the end.
    relatedArticles: z.array(identifier).optional(),
    publishedOn: z.iso.date("must be a date such as 2026-11-25").optional(),
    updatedOn: z.iso.date("must be a date such as 2026-11-25").optional(),
  })
  .superRefine((article, context) => {
    if (article.status === "published" && !article.publishedOn) {
      context.addIssue({
        code: "custom",
        path: ["publishedOn"],
        message: "is required when status is published (the real publication date)",
      });
    }
    if (article.status === "draft" && (article.publishedOn || article.updatedOn)) {
      context.addIssue({
        code: "custom",
        path: ["status"],
        message: "a draft has no publishedOn or updatedOn yet; set status: published",
      });
    }
    if (article.publishedOn && article.updatedOn && article.updatedOn < article.publishedOn) {
      context.addIssue({
        code: "custom",
        path: ["updatedOn"],
        message: "must not be earlier than publishedOn",
      });
    }
  });

export const articlesSchema = z
  .strictObject({
    topics: z.array(z.strictObject({ id: identifier, label: requiredText })).min(1),
    articles: z.array(articleSchema).min(1),
  })
  .superRefine(({ topics, articles }, context) => {
    const featuredCount = articles.filter((article) => article.isFeatured).length;
    if (featuredCount !== 1) {
      context.addIssue({
        code: "custom",
        path: ["articles"],
        message: `exactly one article must have isFeatured: true (found ${featuredCount})`,
      });
    }

    const slugs = articles.map((article) => article.slug);
    for (const slug of findDuplicates(slugs)) {
      context.addIssue({ code: "custom", path: ["articles"], message: `duplicate slug "${slug}"` });
    }
    const topicIds = topics.map((topic) => topic.id);
    for (const id of findDuplicates(topicIds)) {
      context.addIssue({ code: "custom", path: ["topics"], message: `duplicate id "${id}"` });
    }

    articles.forEach((article, articleIndex) => {
      article.topics.forEach((topicId, topicIndex) => {
        if (!topicIds.includes(topicId)) {
          context.addIssue({
            code: "custom",
            path: ["articles", articleIndex, "topics", topicIndex],
            message: `unknown topic "${topicId}" (add it to topics first)`,
          });
        }
      });
      (article.relatedArticles ?? []).forEach((relatedSlug, relatedIndex) => {
        if (relatedSlug === article.slug || !slugs.includes(relatedSlug)) {
          context.addIssue({
            code: "custom",
            path: ["articles", articleIndex, "relatedArticles", relatedIndex],
            message: `"${relatedSlug}" is not another article's slug`,
          });
        }
      });
    });
  });

export const writingCopySchema = z.strictObject({
  statusLabels: z.strictObject({
    draft: requiredText,
    published: requiredText,
  }),
  topicsLabel: requiredText,
  publishedOnLabel: requiredText,
  updatedOnLabel: requiredText,
  projectLabel: requiredText,
  catalog: z.strictObject({
    eyebrow: requiredText,
    title: requiredText,
    description: requiredText,
    featuredEyebrow: requiredText,
    moreArticlesTitle: requiredText,
  }),
  article: z.strictObject({
    eyebrow: requiredText,
    detailsTitle: requiredText,
    backAction: linkAction,
    // Shown at the top of a draft, so it is never read as a finished publication.
    draftNotice: requiredText,
    relatedArticlesTitle: requiredText,
    caseStudyLabel: requiredText,
  }),
});

export type WritingCopy = z.infer<typeof writingCopySchema>;
export type Article = z.output<typeof articlesSchema>["articles"][number];
export type ArticleStatus = Article["status"];
export type ArticleTopic = z.output<typeof articlesSchema>["topics"][number];

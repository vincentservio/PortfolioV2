import { describe, expect, it } from "vitest";

import { extractSectionHeadings } from "@/lib/content/headings";
import {
  findMarkdownProblems,
  getArticle,
  getArticleBody,
  getArticles,
  getCaseStudy,
  getProjects,
} from "@/lib/content/loadContent";
import { ContentError } from "@/lib/content/parseContent";
import { findContentReferenceErrors, findDraftArticles } from "@/lib/content/releaseChecks";
import { articlesSchema } from "@/lib/content/schemas";

// Article records and their Markdown bodies. The release rules for drafts and
// placeholders are also tested with synthetic content in releaseCheck.test.ts.

const TOPICS = [{ id: "testing", label: "Testing" }];

function articleWith(overrides: object) {
  return {
    slug: "golden-regression-testing",
    title: "When Regression Tests Preserve Incorrect Behavior",
    summary: "Golden tests that locked in a wrong baseline.",
    topics: ["testing"],
    status: "draft",
    ...overrides,
  };
}

function articleIssues(articles: object[], topics: object[] = TOPICS) {
  const result = articlesSchema.safeParse({ topics, articles });
  return result.success
    ? []
    : result.error.issues.map((issue) => ({ path: issue.path, message: issue.message }));
}

describe("articlesSchema", () => {
  it("accepts a draft and a published article with its real date", () => {
    expect(
      articleIssues([
        articleWith({ isFeatured: true }),
        articleWith({ slug: "published-note", status: "published", publishedOn: "2026-11-20" }),
      ]),
    ).toEqual([]);
  });

  it("requires a publication date for a published article, and none for a draft", () => {
    expect(articleIssues([articleWith({ isFeatured: true, status: "published" })])).toContainEqual({
      path: ["articles", 0, "publishedOn"],
      message: "is required when status is published (the real publication date)",
    });
    expect(
      articleIssues([articleWith({ isFeatured: true, publishedOn: "2026-11-20" })]),
    ).not.toEqual([]);
  });

  it.each(["20-11-2026", "2026-13-01", "last week"])("rejects the date %j", (publishedOn) => {
    expect(
      articleIssues([articleWith({ isFeatured: true, status: "published", publishedOn })]),
    ).not.toEqual([]);
  });

  it("rejects an update earlier than the publication", () => {
    const article = articleWith({
      isFeatured: true,
      status: "published",
      publishedOn: "2026-11-20",
      updatedOn: "2026-11-01",
    });

    expect(articleIssues([article])).toContainEqual({
      path: ["articles", 0, "updatedOn"],
      message: "must not be earlier than publishedOn",
    });
  });

  it("rejects an unsupported status", () => {
    expect(articleIssues([articleWith({ isFeatured: true, status: "scheduled" })])).not.toEqual([]);
  });

  it("names a duplicate slug, an unknown topic and an unknown related article", () => {
    const issues = articleIssues([
      articleWith({ isFeatured: true, topics: ["blockchain"], relatedArticles: ["missing"] }),
      articleWith({}),
    ]);

    expect(issues).toContainEqual({
      path: ["articles"],
      message: 'duplicate slug "golden-regression-testing"',
    });
    expect(issues).toContainEqual({
      path: ["articles", 0, "topics", 0],
      message: 'unknown topic "blockchain" (add it to topics first)',
    });
    expect(issues).toContainEqual({
      path: ["articles", 0, "relatedArticles", 0],
      message: '"missing" is not another article\'s slug',
    });
  });

  it("requires exactly one featured article", () => {
    expect(articleIssues([articleWith({})])).toContainEqual({
      path: ["articles"],
      message: "exactly one article must have isFeatured: true (found 0)",
    });
  });
});

describe("Markdown bodies", () => {
  function problemsIn(markdown: string) {
    return findMarkdownProblems(markdown, extractSectionHeadings(markdown));
  }

  it("accepts in-page, internal, https and mailto links, and ignores code", () => {
    const markdown = [
      "## Testing strategy",
      "See [the fix](#the-correction), [the case study](/projects/response-lab),",
      "[the docs](https://doc.rust-lang.org/std/) and [email](mailto:me@example.com).",
      "```text",
      "[not a link](javascript:alert(1))",
      "```",
    ].join("\n");

    expect(problemsIn(markdown)).toEqual([]);
  });

  it.each([
    "[x](javascript:alert(1))",
    "[x](http://insecure.example.com)",
    "[x](//evil.example.com)",
    "[x](/projects/../../etc/passwd)",
    "<http://insecure.example.com>",
  ])("rejects the unsafe link in %j", (line) => {
    expect(problemsIn(`## Section\n\n${line}`)).not.toEqual([]);
  });

  it("rejects images, duplicate headings and formatted headings", () => {
    const problems = problemsIn(
      ["## Results", "![screenshot](/images/a.png)", "## Results", "## `Code` heading"].join("\n"),
    );

    expect(problems).toContain("images are not supported in long-form content yet");
    expect(problems).toContain('heading "Results" needs a unique name');
    expect(problems).toContain(
      'heading "`Code` heading" must be plain text (no Markdown formatting)',
    );
  });
});

describe("article content", () => {
  it("has no broken links to projects or missing bodies", () => {
    expect(findContentReferenceErrors()).toEqual([]);
  });

  it("resolves every article slug and gives each body unique anchors", () => {
    for (const article of getArticles().articles) {
      expect(getArticle(article.slug)?.title).toBe(article.title);
      const ids = getArticleBody(article.slug).headings.map((heading) => heading.id);
      expect(new Set(ids).size, article.slug).toBe(ids.length);
    }
    expect(getArticle("does-not-exist")).toBeUndefined();
  });

  it("names the missing file when an article body does not exist", () => {
    expect(() => getArticleBody("does-not-exist")).toThrow(ContentError);
    expect(() => getArticleBody("does-not-exist")).toThrow(
      "content/articles/does-not-exist.md: article could not be read",
    );
  });

  it("lists every draft for the release check, and only drafts", () => {
    const drafts = getArticles().articles.filter((article) => article.status === "draft");

    expect(findDraftArticles()).toHaveLength(drafts.length);
    for (const draft of drafts) {
      expect(findDraftArticles().some((message) => message.includes(`"${draft.slug}"`))).toBe(true);
    }
  });

  it("still reads every case study after the shared Markdown reader was introduced", () => {
    for (const { slug } of getProjects().projects) {
      expect(getCaseStudy(slug).headings.length, slug).toBeGreaterThan(0);
    }
  });
});

import Markdown, { type Components, type ExtraProps } from "react-markdown";

import { slugifyHeading } from "@/lib/content/headings";
import { containsPlaceholder, formatPlaceholdersForDisplay } from "@/lib/content/placeholders";

import styles from "./MarkdownArticle.module.scss";

type MarkdownElement = NonNullable<ExtraProps["node"]>;
type MarkdownContent = MarkdownElement["children"][number];

/** The plain text inside a Markdown element, e.g. a heading's words. */
function getText(node: MarkdownElement | MarkdownContent | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value;
  if ("children" in node) return node.children.map(getText).join("");
  return "";
}

interface MarkdownArticleProps {
  /** Trusted Markdown from content/case-studies/ or content/articles/. */
  markdown: string;
  /** The label on a paragraph that is still a placeholder, e.g. "To be written". */
  draftLabel: string;
  /** The accessible name of each code block, e.g. "Code example". */
  codeBlockLabel: string;
}

/**
 * Renders a long-form Markdown document: a case study or an article. It runs
 * only on the server, so the Markdown library never reaches the browser. Raw
 * HTML and images in the Markdown are dropped, and unsafe link protocols are
 * removed by react-markdown's default URL check. The loaders also reject
 * unsafe link destinations before a page is built.
 */
export function MarkdownArticle({ markdown, draftLabel, codeBlockLabel }: MarkdownArticleProps) {
  const components: Components = {
    // A wide code sample scrolls on its own. Keyboard users must be able to reach
    // and scroll it (WCAG 2.1.1), so it is a focusable, named region. The lint
    // rule does not know that a scrolling region needs focus to be operable.
    pre: ({ children }) => (
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      <pre tabIndex={0} role="region" aria-label={codeBlockLabel} className={styles.codeBlock}>
        {children}
      </pre>
    ),
    // The same ids the table of contents links to (see src/lib/content/headings.ts).
    h2: ({ node, children }) => (
      <h2 id={slugifyHeading(getText(node))} className={styles.sectionHeading}>
        {children}
      </h2>
    ),
    // A paragraph that is still a placeholder is shown as a short, clearly marked draft.
    p: ({ node, children }) => {
      const text = getText(node);
      if (!containsPlaceholder(text)) return <p>{children}</p>;
      return (
        <p className={styles.draft}>
          <span className={styles.draftLabel}>{draftLabel}</span>
          <span>{formatPlaceholdersForDisplay(text)}</span>
        </p>
      );
    },
  };

  return (
    <div className={styles.article}>
      {/* The page owns the only h1, so a Markdown "# " heading is shown as plain text.
          Images are not part of long-form content yet, so they are not rendered. */}
      <Markdown
        skipHtml
        disallowedElements={["h1", "img"]}
        unwrapDisallowed
        components={components}
      >
        {markdown}
      </Markdown>
    </div>
  );
}

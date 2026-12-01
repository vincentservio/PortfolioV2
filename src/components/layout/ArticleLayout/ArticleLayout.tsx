import type { ReactNode } from "react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./ArticleLayout.module.scss";

interface ArticleLayoutProps {
  /** Usually a TableOfContents. Read before the content. */
  tableOfContents: ReactNode;
  /**
   * Optional opening block (facts, media, a draft notice). On small screens it
   * comes first, above the table of contents; from $desktopLarge it opens the
   * reading column and the table of contents starts beside it.
   */
  introduction?: ReactNode;
  children: ReactNode;
}

/**
 * The long-form reading layout shared by case studies and articles: the
 * introduction, the table of contents and the content in that order on small
 * screens; from $desktopLarge a sticky table of contents column beside the
 * introduction and the reading column. CSS only, no scroll tracking.
 */
export function ArticleLayout({ tableOfContents, introduction, children }: ArticleLayoutProps) {
  return (
    <div
      className={joinClassNames(
        styles.articleLayout,
        introduction ? styles.withIntroduction : null,
      )}
    >
      {introduction ? <div className={styles.introduction}>{introduction}</div> : null}
      <aside className={styles.tableOfContents}>{tableOfContents}</aside>
      <div className={styles.content}>{children}</div>
    </div>
  );
}

import type { Metadata } from "next";
import { Copy } from "lucide-react";

import { BentoGrid } from "@/components/layout/BentoGrid/BentoGrid";
import { PracticeGroup } from "@/components/portfolio/PracticeGroup/PracticeGroup";
import { Button } from "@/components/ui/Button/Button";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { IconButton } from "@/components/ui/Button/IconButton";
import { Card } from "@/components/ui/Card/Card";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge/StatusBadge";
import { Tag } from "@/components/ui/Tag/Tag";
import { getPreviewCopy } from "@/lib/content/loadContent";
import { PRACTICE_ILLUSTRATIONS } from "@/lib/content/schemas";

import styles from "./preview.module.scss";

// Development-only component preview at /preview. The .dev.tsx extension is
// recognized only by `pnpm dev` (see next.config.ts), so this route is never built
// into the static export. It is a manual inspection aid, not a test.

export const metadata: Metadata = { robots: { index: false, follow: false } };

const STATUS_TONES: StatusTone[] = ["success", "info", "warning", "error", "neutral"];

// The first two grid cells demonstrate an 8 + 4 split; the rest are thirds.
const GRID_CELL_AREAS = [styles.wideArea, styles.narrowArea];

// The drawings that frame an icon need one; any icon shows the frame.
const FRAMED_ILLUSTRATIONS = new Set(["focus", "orbit", "frame"]);

export default function ComponentPreviewPage() {
  const copy = getPreviewCopy();

  return (
    <>
      <PageHeader
        title={copy.pageHeader.title}
        description={copy.pageHeader.description}
        eyebrow={<StatusBadge tone="info">{copy.pageHeader.eyebrow}</StatusBadge>}
      />

      <section className={styles.section} aria-labelledby="preview-buttons">
        <SectionHeading id="preview-buttons" title={copy.sections.buttons} />
        <div className={styles.row}>
          <Button variant="primary">{copy.buttons.primary}</Button>
          <Button variant="secondary">{copy.buttons.secondary}</Button>
          <Button variant="subtle">{copy.buttons.subtle}</Button>
          <Button disabled>{copy.buttons.disabled}</Button>
          <ButtonLink href="/preview">{copy.buttons.link}</ButtonLink>
          <ButtonLink href="/preview" variant="link">
            {copy.buttons.textLink}
          </ButtonLink>
          <IconButton icon={Copy} label={copy.buttons.iconButtonLabel} />
          <IconButton icon={Copy} label={copy.buttons.iconButtonLabel} variant="secondary" />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="preview-cards">
        <SectionHeading id="preview-cards" title={copy.sections.cards} />
        <BentoGrid>
          <Card className={styles.thirdArea}>
            <h3>{copy.cards.default.title}</h3>
            <p className={styles.cardBody}>{copy.cards.default.body}</p>
          </Card>
          <Card variant="elevated" className={styles.thirdArea}>
            <h3>{copy.cards.elevated.title}</h3>
            <p className={styles.cardBody}>{copy.cards.elevated.body}</p>
          </Card>
          <Card variant="featured" className={styles.thirdArea}>
            <h3>{copy.cards.featured.title}</h3>
            <p className={styles.cardBody}>{copy.cards.featured.body}</p>
          </Card>
        </BentoGrid>
      </section>

      <section className={styles.section} aria-labelledby="preview-labels">
        <SectionHeading id="preview-labels" title={copy.sections.labels} />
        <ul className={styles.row}>
          {copy.tags.map((tag) => (
            <li key={tag}>
              <Tag>{tag}</Tag>
            </li>
          ))}
        </ul>
        <ul className={styles.row}>
          {copy.tags.map((tag) => (
            <li key={tag}>
              <Tag variant="compact">{tag}</Tag>
            </li>
          ))}
        </ul>
        <ul className={styles.row}>
          {STATUS_TONES.map((tone) => (
            <li key={tone}>
              <StatusBadge tone={tone}>{copy.statuses[tone]}</StatusBadge>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="preview-headings">
        <SectionHeading id="preview-headings" title={copy.sections.headings} />
        <Card>
          <SectionHeading
            level={3}
            title={copy.sectionHeading.title}
            description={copy.sectionHeading.description}
            action={<ButtonLink href="/preview">{copy.sectionHeading.action}</ButtonLink>}
          />
        </Card>
      </section>

      <section className={styles.section} aria-labelledby="preview-practice-rows">
        <SectionHeading id="preview-practice-rows" title={copy.sections.practiceRows} />
        <BentoGrid>
          {PRACTICE_ILLUSTRATIONS.map((illustration) => (
            <Card key={illustration} className={styles.thirdArea}>
              <PracticeGroup
                title={copy.practiceRow.title}
                summary={copy.practiceRow.summary}
                terms={copy.practiceRow.terms}
                termsLabel={copy.practiceRow.termsLabel}
                illustration={illustration}
                icon={FRAMED_ILLUSTRATIONS.has(illustration) ? "gauge" : undefined}
              />
            </Card>
          ))}
        </BentoGrid>
      </section>

      <section className={styles.section} aria-labelledby="preview-grid">
        <SectionHeading id="preview-grid" title={copy.sections.grid} />
        <BentoGrid>
          {copy.gridCells.map((cellLabel, index) => (
            // The list is static preview copy that never reorders, so its position is a stable key.
            <Card key={index} className={GRID_CELL_AREAS[index] ?? styles.thirdArea}>
              <p className={styles.gridCellLabel}>{cellLabel}</p>
            </Card>
          ))}
        </BentoGrid>
      </section>
    </>
  );
}

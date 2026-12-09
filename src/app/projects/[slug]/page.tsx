import { ArrowUpRight, ImageOff } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { ArticleLayout } from "@/components/layout/ArticleLayout/ArticleLayout";
import { FeatureShowcase } from "@/components/portfolio/FeatureShowcase/FeatureShowcase";
import { ArchitectureDiagram } from "@/components/portfolio/ArchitectureDiagram/ArchitectureDiagram";
import { MarkdownArticle } from "@/components/portfolio/MarkdownArticle/MarkdownArticle";
import { DemoLink } from "@/components/portfolio/DemoLink/DemoLink";
import { MediaPlaceholder } from "@/components/portfolio/MediaPlaceholder/MediaPlaceholder";
import { PROJECT_STATUS_TONES } from "@/components/portfolio/ProjectCard/ProjectCard";
import { ProjectMetrics } from "@/components/portfolio/ProjectMetrics/ProjectMetrics";
import { RedactionPreview } from "@/components/portfolio/RedactionPreview/RedactionPreview";
import {
  TableOfContents,
  type TableOfContentsEntry,
} from "@/components/portfolio/TableOfContents/TableOfContents";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { FactItem, FactList } from "@/components/ui/FactList/FactList";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { StatusBadge } from "@/components/ui/StatusBadge/StatusBadge";
import { Tag } from "@/components/ui/Tag/Tag";
import {
  getCaseStudy,
  getCommonCopy,
  getDemoForProject,
  getProject,
  getProjectMetrics,
  getProjects,
  getProjectsCopy,
  getShowcasePreviews,
} from "@/lib/content/loadContent";
import { formatContentForDisplay, formatMetricsForDisplay } from "@/lib/content/placeholders";
import { getDemoPath } from "@/lib/content/schemas";

import styles from "./page.module.scss";

// Anchors for the two sections this page adds before the Markdown sections.
const EVIDENCE_SECTION_ID = "engineering-evidence";
const ARCHITECTURE_SECTION_ID = "architecture-overview";
const DETAILS_SECTION_ID = "project-details";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

// Static export: one page per project is generated at build time, and any
// other slug is a 404 rather than a page rendered on request.
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const { name, summary } = formatContentForDisplay(project);
  return { title: name, description: summary };
}

// A project's case study (V2, REVAMP_03). From $desktopLarge: the header beside the
// project's media, then the reading column with a rail beside it (the project's
// details above the table of contents). On smaller screens everything stacks in
// that order. The media is the confirmed feature previews, else the illustration,
// else an honest placeholder; never a made-up screenshot.
export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const storedProject = getProject(slug);
  if (!storedProject) notFound();

  const project = formatContentForDisplay(storedProject);
  const copy = getProjectsCopy();
  const { evidence, longForm } = getCommonCopy();
  const metrics = formatMetricsForDisplay(getProjectMetrics(slug), evidence.placeholderValue);
  const caseStudy = getCaseStudy(slug);
  const demo = getDemoForProject(slug);
  const categoryLabels = getProjects()
    .categories.filter((category) => project.categories.includes(category.id))
    .map((category) => category.label);

  const tableOfContents: TableOfContentsEntry[] = [
    ...(metrics.length > 0
      ? [{ id: EVIDENCE_SECTION_ID, label: copy.caseStudy.evidenceTitle }]
      : []),
    ...(project.architecture
      ? [{ id: ARCHITECTURE_SECTION_ID, label: copy.caseStudy.architectureTitle }]
      : []),
    ...caseStudy.headings.map((heading) => ({ id: heading.id, label: heading.text })),
  ];

  // The same choice as the featured card: confirmed previews, else the illustration.
  const showcasePreviews = getShowcasePreviews(project);
  let media: ReactNode = (
    <MediaPlaceholder icon={ImageOff} message={copy.caseStudy.mediaPlaceholder} />
  );
  if (showcasePreviews.length > 0) {
    media = (
      <FeatureShowcase
        label={copy.showcase.label}
        previews={showcasePreviews}
        placeholderMessage={copy.showcase.mediaPlaceholder}
        recordingLabel={copy.showcase.recordingLabel}
        expandLabel={copy.showcase.expandLabel}
        closeLabel={copy.showcase.closeLabel}
      />
    );
  } else if (project.illustration) {
    media = <RedactionPreview {...project.illustration} />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <PageHeader
          sectionLabel={copy.caseStudy.eyebrow}
          title={project.name}
          description={project.summary}
          backAction={copy.caseStudy.backAction}
          eyebrow={
            <>
              <StatusBadge tone={PROJECT_STATUS_TONES[project.status]}>
                {copy.statusLabels[project.status]}
              </StatusBadge>
              {project.claimStatus === "placeholder" ? (
                <StatusBadge tone="warning">{copy.caseStudy.unconfirmedLabel}</StatusBadge>
              ) : null}
            </>
          }
        />
        <div className={styles.heroMedia}>{media}</div>
      </div>

      {/* The rail is read before the content: on a phone the details and the table of
          contents come first; from $desktopLarge they are a sticky column on the right. */}
      <ArticleLayout
        tableOfContents={
          <div className={styles.rail}>
            <Card as="section" aria-labelledby={DETAILS_SECTION_ID} className={styles.details}>
              <h2 id={DETAILS_SECTION_ID} className={styles.detailsTitle}>
                {copy.caseStudy.detailsTitle}
              </h2>
              <FactList layout="stacked">
                <FactItem term={copy.technologiesLabel}>
                  {project.technologies.map((technology) => (
                    <dd key={technology}>
                      <Tag>{technology}</Tag>
                    </dd>
                  ))}
                </FactItem>
                <FactItem term={copy.caseStudy.categoriesLabel}>
                  {categoryLabels.map((categoryLabel) => (
                    <dd key={categoryLabel}>
                      <Tag>{categoryLabel}</Tag>
                    </dd>
                  ))}
                </FactItem>
              </FactList>
              {project.repositoryUrl || demo ? (
                <div className={styles.actions}>
                  {project.repositoryUrl ? (
                    <ButtonLink href={project.repositoryUrl} variant="secondary">
                      {copy.caseStudy.repositoryLabel}
                      <ArrowUpRight size={16} />
                    </ButtonLink>
                  ) : null}
                  {demo ? (
                    <DemoLink
                      href={getDemoPath(demo.slug)}
                      availability={demo.availability}
                      label={copy.demoActionLabels[demo.availability]}
                    />
                  ) : null}
                </div>
              ) : null}
            </Card>
            <TableOfContents title={longForm.tableOfContentsLabel} entries={tableOfContents} />
          </div>
        }
      >
        {metrics.length > 0 ? (
          <section aria-labelledby={EVIDENCE_SECTION_ID} className={styles.section}>
            <SectionHeading id={EVIDENCE_SECTION_ID} title={copy.caseStudy.evidenceTitle} />
            <ProjectMetrics
              label={copy.caseStudy.evidenceTitle}
              verifiedLabel={evidence.verifiedLabel}
              metrics={metrics}
            />
          </section>
        ) : null}

        {project.architecture ? (
          <section aria-labelledby={ARCHITECTURE_SECTION_ID} className={styles.section}>
            <SectionHeading id={ARCHITECTURE_SECTION_ID} title={copy.caseStudy.architectureTitle} />
            <ArchitectureDiagram {...project.architecture} />
          </section>
        ) : null}

        <MarkdownArticle
          markdown={caseStudy.markdown}
          draftLabel={longForm.draftParagraphLabel}
          codeBlockLabel={longForm.codeBlockLabel}
        />
      </ArticleLayout>
    </div>
  );
}

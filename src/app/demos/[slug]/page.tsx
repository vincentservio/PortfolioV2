import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DEMO_AVAILABILITY_TONES, DemoCard } from "@/components/portfolio/DemoCard/DemoCard";
import { DemoMedia } from "@/components/portfolio/DemoMedia/DemoMedia";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { FactItem, FactList } from "@/components/ui/FactList/FactList";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { StatusBadge } from "@/components/ui/StatusBadge/StatusBadge";
import {
  getDemo,
  getDemos,
  getDemosCopy,
  getProject,
  getProjectsCopy,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getDemoPath, getProjectPath } from "@/lib/content/schemas";

import styles from "./page.module.scss";

const WALKTHROUGH_HEADING_ID = "demo-walkthrough";
const TRANSCRIPT_HEADING_ID = "demo-transcript";
const RELATED_HEADING_ID = "demo-related";
const DETAILS_HEADING_ID = "demo-details";

interface DemoPageProps {
  params: Promise<{ slug: string }>;
}

// Static export: one page per demonstration, generated at build time. Any other
// slug is a 404 rather than a page rendered on request.
export const dynamicParams = false;

export function generateStaticParams() {
  return getDemos().map((demo) => ({ slug: demo.slug }));
}

export async function generateMetadata({ params }: DemoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const demo = getDemo(slug);
  if (!demo) return {};
  const { title, summary } = formatContentForDisplay(demo);
  return { title, description: summary };
}

// One recorded demonstration. With a walkthrough, the page is a media workspace
// from $desktopLarge: the recording (or an honest placeholder) on the left, the
// details, the case study action and the walkthrough on the right. Without one
// there is too little beside the recording for a second column, so the page
// stays a single column. The transcript and related demonstrations follow below.
export default async function DemoPage({ params }: DemoPageProps) {
  const { slug } = await params;
  const storedDemo = getDemo(slug);
  if (!storedDemo) notFound();

  const demo = formatContentForDisplay(storedDemo);
  const copy = getDemosCopy();
  const projectsCopy = getProjectsCopy();
  // The schema check in pnpm content:validate guarantees the project exists.
  const project = getProject(demo.project);
  const isPlanned = demo.availability === "planned";
  const hasWorkspace = Boolean(demo.walkthrough);
  const relatedDemos = formatContentForDisplay(
    getDemos().filter((other) => other.project === demo.project && other.slug !== demo.slug),
  );

  const details = (
    <FactList layout={hasWorkspace ? "stacked" : "inline"}>
      {project ? (
        <FactItem term={copy.projectLabel}>
          <dd>{project.name}</dd>
        </FactItem>
      ) : null}
      <FactItem term={copy.availabilityLabel}>
        <dd>
          <StatusBadge tone={DEMO_AVAILABILITY_TONES[demo.availability]}>
            {copy.availabilityLabels[demo.availability]}
          </StatusBadge>
        </dd>
      </FactItem>
      {demo.media?.type === "video" ? (
        <FactItem term={copy.durationLabel}>
          <dd>{demo.media.duration}</dd>
        </FactItem>
      ) : null}
      {demo.recordedOn ? (
        <FactItem term={copy.recordedOnLabel}>
          <dd>
            <time dateTime={demo.recordedOn}>{demo.recordedOn}</time>
          </dd>
        </FactItem>
      ) : null}
    </FactList>
  );

  const caseStudyAction = project ? (
    <ButtonLink
      href={getProjectPath(project.slug)}
      variant="secondary"
      className={styles.caseStudy}
    >
      {projectsCopy.caseStudyLabel}
      <ArrowRight size={16} />
    </ButtonLink>
  ) : null;

  const media = (
    <div className={styles.media}>
      <DemoMedia title={demo.title} media={demo.media} labels={copy.media} />
    </div>
  );

  return (
    <div className={styles.page}>
      <PageHeader
        sectionLabel={copy.detail.eyebrow}
        title={demo.title}
        description={demo.summary}
        backAction={copy.detail.backAction}
      />

      {hasWorkspace ? (
        <div className={styles.workspace}>
          {media}
          <div className={styles.sidebar}>
            <Card as="section" aria-labelledby={DETAILS_HEADING_ID} className={styles.details}>
              <h2 id={DETAILS_HEADING_ID} className={styles.detailsTitle}>
                {copy.detail.detailsTitle}
              </h2>
              {details}
              {caseStudyAction}
            </Card>

            {demo.walkthrough ? (
              <section aria-labelledby={WALKTHROUGH_HEADING_ID} className={styles.section}>
                <SectionHeading id={WALKTHROUGH_HEADING_ID} title={copy.detail.walkthroughTitle} />
                {isPlanned ? (
                  <p className={styles.plannedNote}>{copy.detail.plannedWalkthroughNote}</p>
                ) : null}
                <ol className={styles.steps}>
                  {demo.walkthrough.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>
            ) : null}
          </div>
        </div>
      ) : (
        <div className={styles.singleColumn}>
          {details}
          {media}
          {caseStudyAction}
        </div>
      )}

      {demo.transcript ? (
        <section aria-labelledby={TRANSCRIPT_HEADING_ID} className={styles.section}>
          <SectionHeading id={TRANSCRIPT_HEADING_ID} title={copy.detail.transcriptTitle} />
          <div className={styles.transcript}>
            {demo.transcript.split(/\n{2,}/).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ) : null}

      {relatedDemos.length > 0 ? (
        <section aria-labelledby={RELATED_HEADING_ID} className={styles.section}>
          <SectionHeading id={RELATED_HEADING_ID} title={copy.detail.relatedTitle} />
          <ul className={styles.related}>
            {relatedDemos.map((related) => (
              <li key={related.slug} className={styles.relatedItem}>
                <DemoCard
                  title={related.title}
                  summary={related.summary}
                  href={getDemoPath(related.slug)}
                  projectName={project?.name ?? related.project}
                  availability={related.availability}
                  headingLevel={3}
                  labels={{
                    project: copy.projectLabel,
                    duration: copy.durationLabel,
                    availability: copy.availabilityLabels[related.availability],
                    noPreview: copy.media.noPreview,
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

import type { Metadata } from "next";

import { DemoCard } from "@/components/portfolio/DemoCard/DemoCard";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { getDemos, getDemosCopy, getProjects } from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getDemoPath } from "@/lib/content/schemas";

import styles from "./page.module.scss";

export function generateMetadata(): Metadata {
  const { catalog } = getDemosCopy();
  return { title: catalog.title, description: catalog.description };
}

// The recorded demonstrations catalog. Cards show a poster image at most; no
// recording is loaded until a visitor opens a demonstration and presses play.
export default function DemosPage() {
  const copy = getDemosCopy();
  const demos = formatContentForDisplay(getDemos());
  const projectNames = new Map(
    getProjects().projects.map((project) => [project.slug, project.name]),
  );

  return (
    <>
      <PageHeader
        sectionLabel={copy.catalog.eyebrow}
        title={copy.catalog.title}
        description={copy.catalog.description}
      />
      <ul className={styles.grid}>
        {demos.map((demo) => (
          <li key={demo.slug} className={styles.gridItem}>
            <DemoCard
              title={demo.title}
              summary={demo.summary}
              href={getDemoPath(demo.slug)}
              projectName={projectNames.get(demo.project) ?? demo.project}
              availability={demo.availability}
              labels={{
                project: copy.projectLabel,
                duration: copy.durationLabel,
                availability: copy.availabilityLabels[demo.availability],
                noPreview: copy.media.noPreview,
              }}
              posterSrc={demo.media?.type === "video" ? demo.media.poster : demo.media?.still}
              duration={demo.media?.type === "video" ? demo.media.duration : undefined}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

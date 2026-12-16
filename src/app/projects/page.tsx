import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import {
  ProjectCatalog,
  type CatalogEntry,
} from "@/components/portfolio/ProjectCatalog/ProjectCatalog";
import { DemoLink } from "@/components/portfolio/DemoLink/DemoLink";
import { FeatureShowcase } from "@/components/portfolio/FeatureShowcase/FeatureShowcase";
import { FeaturedProject } from "@/components/portfolio/FeaturedProject/FeaturedProject";
import { ProjectCard } from "@/components/portfolio/ProjectCard/ProjectCard";
import { RedactionPreview } from "@/components/portfolio/RedactionPreview/RedactionPreview";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import {
  getDemoForProject,
  getProjects,
  getProjectsCopy,
  getShowcasePreviews,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getDemoPath, getProjectPath } from "@/lib/content/schemas";

export function generateMetadata(): Metadata {
  const { catalog } = getProjectsCopy();
  return { title: catalog.title, description: catalog.description };
}

// The case studies catalog. Cards are rendered here, on the server; the small
// ProjectCatalog client component only decides which of them to show.
export default function ProjectsPage() {
  const copy = getProjectsCopy();
  const { categories, projects, featuredProject, additionalProjects } =
    formatContentForDisplay(getProjects());

  // Offer only categories that at least one project belongs to.
  const usedCategoryIds = new Set(projects.flatMap((project) => project.categories));
  const availableCategories = categories.filter((category) => usedCategoryIds.has(category.id));

  const featuredDemo = getDemoForProject(featuredProject.slug);
  // As on the overview: confirmed feature previews, else the illustration, else nothing.
  const showcasePreviews = getShowcasePreviews(featuredProject);
  let featuredPreview: ReactNode = featuredProject.illustration ? (
    <RedactionPreview {...featuredProject.illustration} />
  ) : undefined;
  if (showcasePreviews.length > 0) {
    featuredPreview = (
      <FeatureShowcase
        label={copy.showcase.label}
        previews={showcasePreviews}
        placeholderMessage={copy.showcase.mediaPlaceholder}
        recordingLabel={copy.showcase.recordingLabel}
        expandLabel={copy.showcase.expandLabel}
        closeLabel={copy.showcase.closeLabel}
      />
    );
  }

  const featuredEntry: CatalogEntry = {
    slug: featuredProject.slug,
    categoryIds: featuredProject.categories,
    card: (
      <FeaturedProject
        eyebrow={copy.catalog.featuredEyebrow}
        name={featuredProject.name}
        summary={featuredProject.summary}
        technologies={featuredProject.technologies}
        technologiesLabel={copy.technologiesLabel}
        actions={
          <>
            <ButtonLink href={getProjectPath(featuredProject.slug)} variant="primary">
              {copy.caseStudyLabel}
              <ArrowRight size={16} />
            </ButtonLink>
            {featuredDemo ? (
              <DemoLink
                href={getDemoPath(featuredDemo.slug)}
                availability={featuredDemo.availability}
                label={copy.demoActionLabels[featuredDemo.availability]}
              />
            ) : null}
          </>
        }
        preview={featuredPreview}
      />
    ),
  };

  const entries: CatalogEntry[] = additionalProjects.map((project) => ({
    slug: project.slug,
    categoryIds: project.categories,
    card: (
      <ProjectCard
        name={project.name}
        summary={project.summary}
        status={project.status}
        statusLabel={copy.statusLabels[project.status]}
        technologies={project.technologies}
        technologiesLabel={copy.technologiesLabel}
        href={getProjectPath(project.slug)}
        icon={project.icon}
      />
    ),
  }));

  return (
    <>
      <PageHeader
        sectionLabel={copy.catalog.eyebrow}
        title={copy.catalog.title}
        description={copy.catalog.description}
      />
      <ProjectCatalog
        filterLabel={copy.catalog.filterLabel}
        allCategoriesLabel={copy.catalog.allCategoriesLabel}
        emptyState={copy.catalog.emptyState}
        projectsTitle={copy.catalog.projectsTitle}
        categories={availableCategories}
        featuredEntry={featuredEntry}
        entries={entries}
      />
    </>
  );
}

import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import {
  ProjectCatalog,
  type CatalogEntry,
} from "@/components/portfolio/ProjectCatalog/ProjectCatalog";
import { DemoLink } from "@/components/portfolio/DemoLink/DemoLink";
import { FeaturedProject } from "@/components/portfolio/FeaturedProject/FeaturedProject";
import { ProjectCard } from "@/components/portfolio/ProjectCard/ProjectCard";
import { RedactionPreview } from "@/components/portfolio/RedactionPreview/RedactionPreview";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { getDemoForProject, getProjects, getProjectsCopy } from "@/lib/content/loadContent";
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
        preview={
          featuredProject.illustration ? (
            <RedactionPreview {...featuredProject.illustration} />
          ) : undefined
        }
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
      />
    ),
  }));

  return (
    <>
      <PageHeader title={copy.catalog.title} description={copy.catalog.description} />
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

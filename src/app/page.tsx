import { ArrowRight, ArrowUpRight, CodeXml, Sprout } from "lucide-react";

import { BentoGrid } from "@/components/layout/BentoGrid/BentoGrid";
import { DemoLink } from "@/components/portfolio/DemoLink/DemoLink";
import { ExperienceTimeline } from "@/components/portfolio/ExperienceTimeline/ExperienceTimeline";
import { FeaturedProject } from "@/components/portfolio/FeaturedProject/FeaturedProject";
import { ProfileHero } from "@/components/portfolio/ProfileHero/ProfileHero";
import { ProjectCard } from "@/components/portfolio/ProjectCard/ProjectCard";
import { ProjectMetrics } from "@/components/portfolio/ProjectMetrics/ProjectMetrics";
import { RedactionPreview } from "@/components/portfolio/RedactionPreview/RedactionPreview";
import { SummaryCard } from "@/components/portfolio/SummaryCard/SummaryCard";
import { TechStack } from "@/components/portfolio/TechStack/TechStack";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import {
  getCommonCopy,
  getDemoForProject,
  getExperience,
  getMetrics,
  getOverviewCopy,
  getOverviewPositions,
  getOverviewProjects,
  getPortrait,
  getProfile,
  getProjects,
  getProjectsCopy,
  getSocialLinks,
  getTechnologies,
} from "@/lib/content/loadContent";
import { formatPeriod } from "@/lib/content/dates";
import { formatContentForDisplay, formatMetricsForDisplay } from "@/lib/content/placeholders";
import { getDemoPath, getProjectPath } from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./page.module.scss";

// The overview homepage (BUILD_ORDER_03; project links to case studies since BUILD_ORDER_04). It loads every piece of content and
// composes presentational components; the grid placement lives in page.module.scss.
export default function OverviewPage() {
  const copy = getOverviewCopy();
  // Placeholder markers stay in the YAML for the release check; the page shows
  // only their short descriptions (formatContentForDisplay), and an unresolved
  // metric shows the placeholder value rather than any number.
  const profile = formatContentForDisplay(getProfile());
  const portrait = getPortrait();
  const { evidence, dates } = getCommonCopy();
  const metrics = formatMetricsForDisplay(getMetrics(), evidence.placeholderValue);
  const technologies = formatContentForDisplay(getTechnologies());
  const { totalExperience } = formatContentForDisplay(getExperience());
  const positions = formatContentForDisplay(getOverviewPositions());
  const projectsCopy = getProjectsCopy();
  const { featuredProject } = formatContentForDisplay(getProjects());
  const supportingProjects = formatContentForDisplay(getOverviewProjects());
  const featuredDemo = getDemoForProject(featuredProject.slug);
  const githubUrl = getSocialLinks().find((link) => link.id === "github")?.href ?? null;

  return (
    <BentoGrid
      className={joinClassNames(
        styles.dashboard,
        supportingProjects.length === 0 && styles.withoutSupportingProjects,
        supportingProjects.length === 1 && styles.withOneSupportingProject,
      )}
    >
      <ProfileHero
        className={styles.profileArea}
        headline={profile.headline}
        introduction={profile.introduction}
        availability={profile.availability}
        portrait={portrait}
        portraitPlaceholderLabel={copy.profile.portraitPlaceholderLabel}
        actions={
          <>
            <ButtonLink href={copy.profile.primaryAction.href} variant="primary">
              {copy.profile.primaryAction.label}
              <ArrowRight size={16} />
            </ButtonLink>
            {githubUrl ? (
              <ButtonLink href={githubUrl} variant="secondary">
                {copy.profile.githubActionLabel}
                <ArrowUpRight size={16} />
              </ButtonLink>
            ) : null}
          </>
        }
      />

      <ProjectMetrics
        className={styles.metricsArea}
        label={copy.metrics.label}
        verifiedLabel={evidence.verifiedLabel}
        metrics={metrics}
      />

      <TechStack
        className={styles.techStackArea}
        title={copy.techStack.title}
        technologies={technologies}
        action={copy.techStack.action}
      />

      <ExperienceTimeline
        className={styles.experienceArea}
        title={copy.experience.title}
        totalExperience={totalExperience}
        positions={positions.map((position) => ({
          ...position,
          period: formatPeriod(position.start, position.end, dates),
        }))}
        action={copy.experience.action}
      />

      <FeaturedProject
        className={styles.featuredArea}
        eyebrow={copy.featuredProject.eyebrow}
        name={featuredProject.name}
        summary={featuredProject.summary}
        technologies={featuredProject.technologies}
        technologiesLabel={projectsCopy.technologiesLabel}
        actions={
          <>
            <ButtonLink href={getProjectPath(featuredProject.slug)} variant="primary">
              {projectsCopy.caseStudyLabel}
              <ArrowRight size={16} />
            </ButtonLink>
            {featuredDemo ? (
              <DemoLink
                href={getDemoPath(featuredDemo.slug)}
                availability={featuredDemo.availability}
                label={projectsCopy.demoActionLabels[featuredDemo.availability]}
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

      <SummaryCard
        id="more-projects-heading"
        className={styles.moreProjectsArea}
        icon={CodeXml}
        title={copy.moreProjects.title}
        description={copy.moreProjects.description}
        action={copy.moreProjects.action}
      />

      {supportingProjects.map((project) => (
        <ProjectCard
          key={project.slug}
          className={styles.projectArea}
          name={project.name}
          summary={project.summary}
          status={project.status}
          statusLabel={projectsCopy.statusLabels[project.status]}
          technologies={project.technologies}
          technologiesLabel={projectsCopy.technologiesLabel}
          href={getProjectPath(project.slug)}
        />
      ))}

      <SummaryCard
        id="philosophy-heading"
        className={styles.philosophyArea}
        icon={Sprout}
        title={copy.philosophy.title}
        description={profile.engineeringPhilosophy}
        action={copy.philosophy.action}
      />
    </BentoGrid>
  );
}

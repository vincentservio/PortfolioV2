import { ArrowRight, FileText, Sprout } from "lucide-react";
import type { ReactNode } from "react";

import { DemoLink } from "@/components/portfolio/DemoLink/DemoLink";
import { ExperienceTimeline } from "@/components/portfolio/ExperienceTimeline/ExperienceTimeline";
import { FeatureShowcase } from "@/components/portfolio/FeatureShowcase/FeatureShowcase";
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
  getOverviewSkills,
  getPortrait,
  getProfile,
  getProjects,
  getProjectsCopy,
  getShowcasePreviews,
} from "@/lib/content/loadContent";
import { formatPeriod } from "@/lib/content/dates";
import { formatContentForDisplay, formatMetricsForDisplay } from "@/lib/content/placeholders";
import { getDemoPath, getProjectPath } from "@/lib/content/schemas";

import styles from "./page.module.scss";
import ParticlesBackground from "./ParticlesBackground";

// A supporting project card on the overview lists only its first technologies;
// the case study lists them all.
const SUPPORTING_PROJECT_TECHNOLOGIES = 2;

// The overview homepage (V2, REVAMP_02). It loads every piece of content and
// composes presentational components; the layout lives in page.module.scss.
// DOM order is reading order: hero, metrics, then the sidebar (skills,
// experience) and the main column (featured project, supporting projects,
// philosophy).
export default function OverviewPage() {
  const copy = getOverviewCopy();
  // Placeholder markers stay in the YAML for the release check; the page shows
  // only their short descriptions (formatContentForDisplay), and an unresolved
  // metric shows the placeholder value rather than any number.
  const profile = formatContentForDisplay(getProfile());
  const portrait = getPortrait();
  const { evidence, dates } = getCommonCopy();
  const metrics = formatMetricsForDisplay(getMetrics(), evidence.placeholderValue);
  const skills = getOverviewSkills().map((skill) => ({
    ...skill,
    name: formatContentForDisplay(skill.name),
  }));
  const { totalExperience } = formatContentForDisplay(getExperience());
  const positions = formatContentForDisplay(getOverviewPositions());
  const projectsCopy = getProjectsCopy();
  const { featuredProject } = formatContentForDisplay(getProjects());
  const supportingProjects = formatContentForDisplay(getOverviewProjects());
  const featuredDemo = getDemoForProject(featuredProject.slug);
  // The confirmed feature previews take the place of the illustration; with none,
  // the illustration (or nothing) shows as before.
  const showcasePreviews = getShowcasePreviews(featuredProject);
  let featuredPreview: ReactNode = featuredProject.illustration ? (
    <RedactionPreview {...featuredProject.illustration} />
  ) : undefined;
  if (showcasePreviews.length > 0) {
    featuredPreview = (
      <FeatureShowcase
        label={projectsCopy.showcase.label}
        previews={showcasePreviews}
        placeholderMessage={projectsCopy.showcase.mediaPlaceholder}
        recordingLabel={projectsCopy.showcase.recordingLabel}
        expandLabel={projectsCopy.showcase.expandLabel}
        closeLabel={projectsCopy.showcase.closeLabel}
      />
    );
  }

  return (
    <div className={styles.overview}>
      <ParticlesBackground />
      <ProfileHero
        className={styles.hero}
        headline={profile.headline}
        headlineHighlight={profile.headlineHighlight}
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
            <ButtonLink href={copy.profile.secondaryAction.href} variant="secondary">
              <FileText size={16} />
              {copy.profile.secondaryAction.label}
            </ButtonLink>
          </>
        }
      />

      <ProjectMetrics
        className={styles.metrics}
        label={copy.metrics.label}
        verifiedLabel={evidence.verifiedLabel}
        metrics={metrics}
        framed={false}
      />

      <div className={styles.sidebar}>
        <TechStack title={copy.techStack.title} skills={skills} action={copy.techStack.action} />
        <ExperienceTimeline
          className={styles.experience}
          title={copy.experience.title}
          totalExperience={totalExperience}
          positions={positions.map((position) => ({
            ...position,
            period: formatPeriod(position.start, position.end, dates),
          }))}
          action={copy.experience.action}
        />
      </div>

      <div className={styles.primaryColumn}>
        <FeaturedProject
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
                  variant="link"
                />
              ) : null}
            </>
          }
          preview={featuredPreview}
        />

        {/* One equal column per card, so zero, one or two supporting projects
            never leave an empty cell beside the philosophy card. */}
        <div className={styles.lowerRow}>
          {supportingProjects.map((project) => (
            <ProjectCard
              key={project.slug}
              name={project.name}
              summary={project.summary}
              status={project.status}
              statusLabel={projectsCopy.statusLabels[project.status]}
              technologies={project.technologies.slice(0, SUPPORTING_PROJECT_TECHNOLOGIES)}
              technologiesLabel={projectsCopy.technologiesLabel}
              href={getProjectPath(project.slug)}
              icon={project.icon}
            />
          ))}
          <SummaryCard
            id="philosophy-heading"
            icon={Sprout}
            title={copy.philosophy.title}
            description={profile.engineeringPhilosophy}
            action={copy.philosophy.action}
          />
        </div>
      </div>
    </div>
  );
}

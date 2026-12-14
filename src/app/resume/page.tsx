import type { Metadata } from "next";
import Link from "next/link";

import { ExperienceDetails } from "@/components/portfolio/ExperienceDetails/ExperienceDetails";
import { QualificationList } from "@/components/portfolio/QualificationList/QualificationList";
import { ResumeDownload } from "@/components/portfolio/ResumeDownload/ResumeDownload";
import { SkillGroups } from "@/components/portfolio/SkillGroups/SkillGroups";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { StatusBadge } from "@/components/ui/StatusBadge/StatusBadge";
import {
  getCommonCopy,
  getExperience,
  getLogoCredits,
  getProfile,
  getProjects,
  getQualifications,
  getResumeCopy,
  getResumeFile,
  getSkillGroups,
} from "@/lib/content/loadContent";
import { formatPeriod, formatYearMonth } from "@/lib/content/dates";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getProjectPath, LOGO_CREDITS_ID } from "@/lib/content/schemas";

import styles from "./page.module.scss";

const EXPERIENCE_HEADING_ID = "resume-experience";
const SKILLS_HEADING_ID = "resume-skills";
const EDUCATION_HEADING_ID = "resume-education";
const CERTIFICATIONS_HEADING_ID = "resume-certifications";
const PROJECTS_HEADING_ID = "resume-projects";

export function generateMetadata(): Metadata {
  return { title: getResumeCopy().title };
}

// The résumé. Every fact comes from the same records as the overview (profile,
// experience, skills, projects) plus qualifications; this route only arranges them.
export default function ResumePage() {
  const copy = getResumeCopy();
  const { dates } = getCommonCopy();
  const profile = formatContentForDisplay(getProfile());
  const experience = formatContentForDisplay(getExperience());
  const skillGroups = formatContentForDisplay(getSkillGroups());
  const logoCredits = getLogoCredits();
  const { education, certifications } = formatContentForDisplay(getQualifications());
  const { projects } = formatContentForDisplay(getProjects());
  const resumeFile = getResumeFile();

  const positions = experience.positions.map((position) => ({
    ...position,
    period: formatPeriod(position.start, position.end, dates),
  }));

  return (
    <div className={styles.page}>
      <PageHeader
        sectionLabel={copy.title}
        title={profile.name}
        description={profile.introduction}
        eyebrow={
          <StatusBadge tone={profile.availability.isOpenToOpportunities ? "success" : "neutral"}>
            {profile.availability.label}
          </StatusBadge>
        }
      />

      <div className={styles.actions}>
        <ResumeDownload
          href={resumeFile}
          label={copy.download.label}
          unavailableMessage={copy.download.unavailable}
        />
        <ButtonLink href={copy.contactAction.href} variant="secondary">
          {copy.contactAction.label}
        </ButtonLink>
      </div>

      <div className={styles.columns}>
        {/* The experience reads as one document surface (V2 reference); the side
            column stays open, so no card sits inside another. */}
        <Card as="section" aria-labelledby={EXPERIENCE_HEADING_ID} className={styles.mainColumn}>
          <SectionHeading id={EXPERIENCE_HEADING_ID} title={copy.experienceTitle} />
          <ExperienceDetails
            positions={positions}
            labels={{ achievements: copy.achievementsLabel, technologies: copy.technologiesLabel }}
          />
        </Card>

        <div className={styles.sideColumn}>
          <section aria-labelledby={SKILLS_HEADING_ID}>
            <SectionHeading id={SKILLS_HEADING_ID} title={copy.skillsTitle} />
            <SkillGroups groups={skillGroups} />
            {/* The notices the technology logos require; the footer links here. */}
            {logoCredits.length > 0 ? (
              <div id={LOGO_CREDITS_ID} className={styles.logoCredits}>
                <h3 className={styles.logoCreditsTitle}>{copy.logoCreditsTitle}</h3>
                <ul className={styles.logoCreditsList}>
                  {logoCredits.map((credit) => (
                    <li key={credit}>{credit}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          {education.length > 0 ? (
            <section aria-labelledby={EDUCATION_HEADING_ID}>
              <SectionHeading id={EDUCATION_HEADING_ID} title={copy.educationTitle} />
              <QualificationList
                items={education.map((record) => ({
                  id: record.id,
                  title: record.qualification,
                  source: record.institution,
                  date: record.completed
                    ? formatYearMonth(record.completed, dates.locale)
                    : undefined,
                  description: record.description,
                }))}
              />
            </section>
          ) : null}

          {certifications.length > 0 ? (
            <section aria-labelledby={CERTIFICATIONS_HEADING_ID}>
              <SectionHeading id={CERTIFICATIONS_HEADING_ID} title={copy.certificationsTitle} />
              <QualificationList
                items={certifications.map((record) => ({
                  id: record.id,
                  title: record.name,
                  source: record.issuer,
                  date: record.issued ? formatYearMonth(record.issued, dates.locale) : undefined,
                  link: record.credentialUrl
                    ? { href: record.credentialUrl, label: copy.credentialLabel }
                    : undefined,
                }))}
              />
            </section>
          ) : null}

          <section aria-labelledby={PROJECTS_HEADING_ID}>
            <SectionHeading id={PROJECTS_HEADING_ID} title={copy.projectsTitle} />
            <ul className={styles.projects}>
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link href={getProjectPath(project.slug)} className={styles.projectLink}>
                    {project.name}
                  </Link>
                  <p className={styles.projectSummary}>{project.summary}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

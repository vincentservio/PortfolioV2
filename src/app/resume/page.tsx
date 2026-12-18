import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ExperienceDetails } from "@/components/portfolio/ExperienceDetails/ExperienceDetails";
import { PracticeCatalog } from "@/components/portfolio/PracticeCatalog/PracticeCatalog";
import { PracticeGroup } from "@/components/portfolio/PracticeGroup/PracticeGroup";
import { QualificationList } from "@/components/portfolio/QualificationList/QualificationList";
import { ResumeDownload } from "@/components/portfolio/ResumeDownload/ResumeDownload";
import { ResumeIcon } from "@/components/portfolio/ResumeIcon/ResumeIcon";
import { TableOfContents } from "@/components/portfolio/TableOfContents/TableOfContents";
import { TechnologyList } from "@/components/portfolio/TechnologyList/TechnologyList";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { CategoryBrowser } from "@/components/ui/CategoryBrowser/CategoryBrowser";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { StatusBadge } from "@/components/ui/StatusBadge/StatusBadge";
import { TopicSwitcher } from "@/components/ui/TopicSwitcher/TopicSwitcher";
import {
  getCommonCopy,
  getEngineeringPractices,
  getExperience,
  getLogoCredits,
  getProfile,
  getProjects,
  getQualifications,
  getResumeCopy,
  getResumeFile,
  getSkillCategories,
} from "@/lib/content/loadContent";
import { formatPeriod, formatYearMonth } from "@/lib/content/dates";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getProjectPath, LOGO_CREDITS_ID } from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./page.module.scss";

// Stable section ids: the in-page links (and anyone's bookmark) point at them.
const EXPERIENCE_SECTION_ID = "experience";
const SKILLS_SECTION_ID = "skills";
const PRACTICES_SECTION_ID = "practices";
const PROJECTS_SECTION_ID = "projects";

const EXPERIENCE_HEADING_ID = "resume-experience";
const SKILLS_HEADING_ID = "resume-skills";
const PRACTICES_HEADING_ID = "resume-practices";
const LOGO_CREDITS_HEADING_ID = "resume-logo-credits";
const EDUCATION_HEADING_ID = "resume-education";
const CERTIFICATIONS_HEADING_ID = "resume-certifications";
const PROJECTS_HEADING_ID = "resume-projects";

export function generateMetadata(): Metadata {
  return { title: getResumeCopy().title };
}

// The résumé. Every fact comes from the same records as the overview (profile,
// experience, skills, projects) plus qualifications and engineering practices;
// this route only arranges them.
export default function ResumePage() {
  const copy = getResumeCopy();
  const { dates } = getCommonCopy();
  const profile = formatContentForDisplay(getProfile());
  const experience = formatContentForDisplay(getExperience());
  const skills = formatContentForDisplay(getSkillCategories());
  const practices = formatContentForDisplay(getEngineeringPractices());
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
      {/* The introduction, with its actions beside it where the window has room. */}
      <div className={styles.intro}>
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
          {/* Only a configured PDF is offered; without one the page says nothing about it. */}
          {resumeFile ? (
            <ResumeDownload
              href={resumeFile}
              label={copy.download.label}
              unavailableMessage={copy.download.unavailable}
            />
          ) : null}
          <ButtonLink href={copy.contactAction.href} variant="secondary">
            {copy.contactAction.label}
          </ButtonLink>
        </div>
      </div>

      {/* Phones and tablets: the sidebar sits far below the experience, so a row of
          links reaches each part directly. */}
      <TableOfContents
        variant="row"
        title={copy.jumpLinks.title}
        className={styles.jumpLinks}
        entries={[
          { id: EXPERIENCE_SECTION_ID, label: copy.jumpLinks.experience },
          { id: SKILLS_SECTION_ID, label: copy.jumpLinks.skills },
          { id: PRACTICES_SECTION_ID, label: copy.jumpLinks.practices },
          { id: PROJECTS_SECTION_ID, label: copy.jumpLinks.projects },
        ]}
      />

      {/* Experience first, 7 : 3 beside the sidebar from $desktopLarge, the sidebar
          below it otherwise. The source order is the reading order everywhere. */}
      <div className={styles.columns}>
        {/* One document surface (V2 reference): the sections are divided by
            hairlines, never boxed in cards of their own. */}
        <Card className={styles.document}>
          <section
            id={EXPERIENCE_SECTION_ID}
            aria-labelledby={EXPERIENCE_HEADING_ID}
            className={styles.documentSection}
          >
            <SectionHeading id={EXPERIENCE_HEADING_ID} title={copy.experienceTitle} />
            <ExperienceDetails
              positions={positions}
              labels={{
                achievements: copy.achievementsLabel,
                technologies: copy.technologiesLabel,
              }}
            />
          </section>

          {education.length > 0 ? (
            <section aria-labelledby={EDUCATION_HEADING_ID} className={styles.documentSection}>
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
            <section aria-labelledby={CERTIFICATIONS_HEADING_ID} className={styles.documentSection}>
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

          <section
            id={PROJECTS_SECTION_ID}
            aria-labelledby={PROJECTS_HEADING_ID}
            className={styles.documentSection}
          >
            <SectionHeading id={PROJECTS_HEADING_ID} title={copy.projectsTitle} />
            <ul className={styles.projects}>
              {projects.map((project) => (
                <li key={project.slug} className={styles.project}>
                  <Link href={getProjectPath(project.slug)} className={styles.projectLink}>
                    {project.name}
                  </Link>
                  <p className={styles.projectSummary}>{project.summary}</p>
                </li>
              ))}
            </ul>
          </section>
        </Card>

        <div className={styles.sidebar}>
          <Card
            as="section"
            id={SKILLS_SECTION_ID}
            aria-labelledby={SKILLS_HEADING_ID}
            className={styles.sidebarCard}
          >
            <SectionHeading id={SKILLS_HEADING_ID} title={copy.skillsTitle} />
            <CategoryBrowser
              label={copy.skillsCategoriesLabel}
              defaultCategoryId={skills.defaultCategoryId}
              categories={skills.categories.map((category) => ({
                id: category.id,
                label: category.label,
                icon: <ResumeIcon name={category.icon} />,
                panel: <TechnologyList label={category.label} technologies={category.skills} />,
                print: category.id === skills.coreStackId ? "omit" : "include",
              }))}
            />
          </Card>

          {/* The practices card and the logo credits stay together, so the credits
              sit under the practices whether the sidebar is one column or two. */}
          <div className={styles.sidebarStack}>
            {/* On screen, eight topics of three rows each; on paper, every practice
                record once, under its category (REVAMP_07.1). */}
            <Card
              as="section"
              id={PRACTICES_SECTION_ID}
              aria-labelledby={PRACTICES_HEADING_ID}
              className={joinClassNames(styles.sidebarCard, styles.practicesCard)}
            >
              <SectionHeading id={PRACTICES_HEADING_ID} title={copy.practicesTitle} />
              <TopicSwitcher
                label={copy.practicesCategoriesLabel}
                defaultTopicId={practices.defaultTopicId}
                topics={practices.topics.map((topic) => ({
                  id: topic.id,
                  label: topic.label,
                  name: topic.name,
                  rows: topic.groups.map((group) => ({
                    id: group.id,
                    content: (
                      <PracticeGroup
                        title={group.title}
                        summary={group.summary}
                        terms={group.terms}
                        termsLabel={copy.practiceTagsLabel}
                        illustration={group.illustration}
                        icon={group.icon}
                      />
                    ),
                  })),
                }))}
              />
              <PracticeCatalog
                categories={practices.categories}
                tagsLabel={copy.practiceTagsLabel}
              />
            </Card>

            {/* The notices the technology logos require: a short summary, with every
                notice one click away on this page. The footer links here. */}
            {logoCredits.length > 0 ? (
              <section
                id={LOGO_CREDITS_ID}
                aria-labelledby={LOGO_CREDITS_HEADING_ID}
                className={styles.logoCredits}
              >
                <h2 id={LOGO_CREDITS_HEADING_ID} className={styles.logoCreditsTitle}>
                  {copy.logoCreditsTitle}
                </h2>
                <p className={styles.logoCreditsSummary}>{copy.logoCreditsSummary}</p>
                <details className={styles.logoCreditsDetails}>
                  <summary className={styles.logoCreditsToggle}>
                    {copy.logoCreditsShowAll}
                    <ChevronRight
                      size={14}
                      aria-hidden="true"
                      className={styles.logoCreditsChevron}
                    />
                  </summary>
                  <ul className={styles.logoCreditsList}>
                    {logoCredits.map((credit) => (
                      <li key={credit}>{credit}</li>
                    ))}
                  </ul>
                </details>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

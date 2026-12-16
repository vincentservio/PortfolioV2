import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import { ContactMethods } from "@/components/portfolio/ContactMethods/ContactMethods";
import { ResumeDownload } from "@/components/portfolio/ResumeDownload/ResumeDownload";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { PageHeader } from "@/components/ui/PageHeader/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { StatusBadge } from "@/components/ui/StatusBadge/StatusBadge";
import { Tag } from "@/components/ui/Tag/Tag";
import {
  getContactCopy,
  getProfile,
  getResumeCopy,
  getResumeFile,
  getSocialLinks,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";

import styles from "./page.module.scss";

const AVAILABILITY_HEADING_ID = "contact-availability";
const METHODS_HEADING_ID = "contact-methods";
const MORE_HEADING_ID = "contact-more";

export function generateMetadata(): Metadata {
  const { title, description } = getContactCopy();
  return { title, description };
}

// Contact: direct links only (email, LinkedIn, GitHub from socials.yaml). There is
// no form and nothing is sent from this site. Availability and role preferences
// come from the profile, the same source the overview and résumé use.
export default function ContactPage() {
  const copy = getContactCopy();
  const resumeCopy = getResumeCopy();
  const profile = formatContentForDisplay(getProfile());
  const contactMethods = getSocialLinks();
  const resumeFile = getResumeFile();

  return (
    <div className={styles.page}>
      <PageHeader sectionLabel={copy.eyebrow} title={copy.title} description={copy.description} />

      <div className={styles.columns}>
        {/* Each method is its own row (V2), so the section is open, not a card. */}
        <section aria-labelledby={METHODS_HEADING_ID} className={styles.methods}>
          <SectionHeading id={METHODS_HEADING_ID} title={copy.methodsTitle} level={2} />
          <ContactMethods methods={contactMethods} unavailableLabel={copy.unavailableMethod} />
        </section>

        <Card as="section" variant="tinted" aria-labelledby={AVAILABILITY_HEADING_ID}>
          <SectionHeading id={AVAILABILITY_HEADING_ID} title={copy.availabilityTitle} />
          <StatusBadge tone={profile.availability.isOpenToOpportunities ? "success" : "neutral"}>
            {profile.availability.label}
          </StatusBadge>
          {profile.rolePreferences && profile.rolePreferences.length > 0 ? (
            <>
              <h3 className={styles.subheading}>{copy.rolePreferencesTitle}</h3>
              <ul aria-label={copy.rolePreferencesTitle} className={styles.roles}>
                {profile.rolePreferences.map((role) => (
                  <li key={role}>
                    <Tag>{role}</Tag>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </Card>
      </div>

      <section aria-labelledby={MORE_HEADING_ID}>
        <SectionHeading id={MORE_HEADING_ID} title={copy.moreTitle} />
        <div className={styles.actions}>
          <ButtonLink href={copy.resumeAction.href} variant="secondary">
            {copy.resumeAction.label}
            <ArrowRight size={16} />
          </ButtonLink>
          <ButtonLink href={copy.projectsAction.href} variant="secondary">
            {copy.projectsAction.label}
            <ArrowRight size={16} />
          </ButtonLink>
          <ResumeDownload
            href={resumeFile}
            label={resumeCopy.download.label}
            unavailableMessage={resumeCopy.download.unavailable}
          />
        </div>
      </section>
    </div>
  );
}

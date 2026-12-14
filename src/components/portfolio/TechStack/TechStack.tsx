import { ArrowRight, CodeXml } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { TechnologyName } from "@/components/ui/TechnologyName/TechnologyName";

import styles from "./TechStack.module.scss";

const HEADING_ID = "tech-stack-heading";

/** One skill as the card shows it. The route resolves and validates the logo path. */
export interface TechStackSkill {
  name: string;
  /** A local SVG in public/images/technologies/, or null to show the name only. */
  logoSrc: string | null;
}

interface TechStackProps {
  title: string;
  skills: TechStackSkill[];
  action: { label: string; href: string };
  className?: string;
}

/**
 * The core skills: plain names, each with its technology logo when one is
 * configured (the same TechnologyName as the résumé). No proficiency levels.
 */
export function TechStack({ title, skills, action, className }: TechStackProps) {
  return (
    <Card as="section" aria-labelledby={HEADING_ID} className={className}>
      <SectionHeading
        id={HEADING_ID}
        title={title}
        icon={CodeXml}
        action={
          <ButtonLink href={action.href} variant="link">
            {action.label}
            <ArrowRight size={16} />
          </ButtonLink>
        }
      />
      <ul className={styles.list}>
        {skills.map((skill) => (
          // The schema requires unique names, so each name is a stable key.
          <li key={skill.name} className={styles.skill}>
            <TechnologyName name={skill.name} logoSrc={skill.logoSrc} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

import { ArrowRight, CodeXml } from "lucide-react";
import Image from "next/image";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";

import styles from "./TechStack.module.scss";

const HEADING_ID = "tech-stack-heading";
const LOGO_SIZE = 20;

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
 * configured. No proficiency levels. The logo is decorative (empty alt text),
 * because the name beside it already says what it is.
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
            {skill.logoSrc ? (
              // A local file served as is (static export); never fetched from another site.
              <Image
                src={skill.logoSrc}
                alt=""
                width={LOGO_SIZE}
                height={LOGO_SIZE}
                unoptimized
                className={styles.logo}
              />
            ) : null}
            <span className={styles.name}>{skill.name}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

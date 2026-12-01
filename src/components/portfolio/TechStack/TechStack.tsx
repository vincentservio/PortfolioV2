import { ArrowRight, Layers } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";
import { Tag } from "@/components/ui/Tag/Tag";

import styles from "./TechStack.module.scss";

const HEADING_ID = "tech-stack-heading";

interface TechStackProps {
  title: string;
  technologies: string[];
  action: { label: string; href: string };
  className?: string;
}

/** The technologies used in day-to-day work, as plain labels (no logos or skill levels). */
export function TechStack({ title, technologies, action, className }: TechStackProps) {
  return (
    <Card as="section" aria-labelledby={HEADING_ID} className={className}>
      <SectionHeading id={HEADING_ID} title={title} icon={Layers} />
      <ul className={styles.list}>
        {technologies.map((technology) => (
          // The schema requires unique names, so each name is a stable key.
          <li key={technology} className={styles.item}>
            <Tag>{technology}</Tag>
          </li>
        ))}
      </ul>
      <ButtonLink href={action.href} variant="link" className={styles.action}>
        {action.label}
        <ArrowRight size={16} />
      </ButtonLink>
    </Card>
  );
}

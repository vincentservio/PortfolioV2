import { ArrowRight, type LucideIcon } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Card } from "@/components/ui/Card/Card";
import { SectionHeading } from "@/components/ui/SectionHeading/SectionHeading";

import styles from "./SummaryCard.module.scss";

interface SummaryCardProps {
  /** Used as the heading id that names the section. Must be unique on the page. */
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  action: { label: string; href: string };
  className?: string;
}

/**
 * A short reflective statement with a link to more, such as "Engineering
 * Philosophy". Its quiet violet tint sets it apart from the project cards.
 */
export function SummaryCard({ id, icon, title, description, action, className }: SummaryCardProps) {
  return (
    <Card as="section" variant="tinted" aria-labelledby={id} className={className}>
      <div className={styles.layout}>
        <SectionHeading id={id} title={title} icon={icon} />
        <p className={styles.description}>{description}</p>
        <ButtonLink href={action.href} variant="link" className={styles.action}>
          {action.label}
          <ArrowRight size={16} />
        </ButtonLink>
      </div>
    </Card>
  );
}

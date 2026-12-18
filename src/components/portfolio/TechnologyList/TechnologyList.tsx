import {
  TechnologyName,
  type TechnologyVisual,
} from "@/components/ui/TechnologyName/TechnologyName";

import styles from "./TechnologyList.module.scss";

interface TechnologyListProps {
  /** The accessible name of the list, usually its category label. */
  label: string;
  technologies: TechnologyVisual[];
}

/**
 * Technologies as flat rows: each name with its logo or neutral icon, through
 * the same TechnologyName as the overview. No levels, ratings or years.
 */
export function TechnologyList({ label, technologies }: TechnologyListProps) {
  return (
    <ul aria-label={label} className={styles.list}>
      {/* The schema requires unique names, so each name is a stable key. */}
      {technologies.map((technology) => (
        <li key={technology.name} className={styles.item}>
          <TechnologyName {...technology} />
        </li>
      ))}
    </ul>
  );
}

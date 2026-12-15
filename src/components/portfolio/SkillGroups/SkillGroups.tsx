import {
  TechnologyName,
  type TechnologyVisual,
} from "@/components/ui/TechnologyName/TechnologyName";

import styles from "./SkillGroups.module.scss";

interface SkillGroupsProps {
  groups: {
    id: string;
    label: string;
    /** Each skill with its local logo or icon (logoSrc null: the name only). */
    skills: TechnologyVisual[];
  }[];
}

/**
 * Technical skills under group names: no levels, ratings or years. Each name has
 * its logo or neutral icon, the same TechnologyName and configuration as the overview.
 */
export function SkillGroups({ groups }: SkillGroupsProps) {
  return (
    <div className={styles.groups}>
      {groups.map((group) => (
        <div key={group.id} className={styles.group}>
          <h3 className={styles.label}>{group.label}</h3>
          <ul aria-label={group.label} className={styles.skills}>
            {group.skills.map((skill) => (
              // The schema requires unique names, so each name is a stable key.
              <li key={skill.name} className={styles.skill}>
                <TechnologyName {...skill} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

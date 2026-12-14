import { TechnologyName } from "@/components/ui/TechnologyName/TechnologyName";

import styles from "./SkillGroups.module.scss";

interface SkillGroupsProps {
  groups: {
    id: string;
    label: string;
    /** Each skill with its local logo, or null to show the name only. */
    skills: { name: string; logoSrc: string | null }[];
  }[];
}

/**
 * Technical skills under group names: no levels, ratings or years. Each name has
 * its logo when one is configured, the same TechnologyName as the overview.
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
                <TechnologyName name={skill.name} logoSrc={skill.logoSrc} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

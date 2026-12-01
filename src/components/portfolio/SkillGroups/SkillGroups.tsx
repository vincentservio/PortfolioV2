import { Tag } from "@/components/ui/Tag/Tag";

import styles from "./SkillGroups.module.scss";

interface SkillGroupsProps {
  groups: { id: string; label: string; skills: string[] }[];
}

/** Technical skills under group names, as plain tags: no levels, ratings or years. */
export function SkillGroups({ groups }: SkillGroupsProps) {
  return (
    <div className={styles.groups}>
      {groups.map((group) => (
        <div key={group.id} className={styles.group}>
          <h3 className={styles.label}>{group.label}</h3>
          <ul aria-label={group.label} className={styles.skills}>
            {group.skills.map((skill) => (
              <li key={skill}>
                <Tag>{skill}</Tag>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

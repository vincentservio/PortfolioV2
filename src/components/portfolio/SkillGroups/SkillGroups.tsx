import type { ReactNode } from "react";

import {
  TechnologyName,
  type TechnologyVisual,
} from "@/components/ui/TechnologyName/TechnologyName";

import styles from "./SkillGroups.module.scss";

interface SkillGroup<Skill> {
  id: string;
  label: string;
  skills: Skill[];
}

type SkillGroupsProps =
  | {
      /** Technologies: each name with its local logo or icon (logoSrc null: the name only). */
      variant?: "technologies";
      groups: SkillGroup<TechnologyVisual>[];
    }
  | {
      /** Practices and methods: names only, in the same grid and type. */
      variant: "text";
      groups: SkillGroup<string>[];
    };

/**
 * Skills under group names: no levels, ratings or years. Technologies have their
 * logo or neutral icon, the same TechnologyName and configuration as the overview;
 * the text variant lists names alone, in the same grid.
 */
export function SkillGroups(props: SkillGroupsProps) {
  // The schema requires unique names, so each name is a stable key.
  const groups: SkillGroup<ReactNode>[] =
    props.variant === "text"
      ? props.groups.map((group) => ({
          ...group,
          skills: group.skills.map((skill) => (
            <li key={skill} className={`${styles.skill} ${styles.textSkill}`}>
              {skill}
            </li>
          )),
        }))
      : props.groups.map((group) => ({
          ...group,
          skills: group.skills.map((skill) => (
            <li key={skill.name} className={styles.skill}>
              <TechnologyName {...skill} />
            </li>
          )),
        }));

  return (
    <div className={styles.groups}>
      {groups.map((group) => (
        <div key={group.id} className={styles.group}>
          <h3 className={styles.label}>{group.label}</h3>
          <ul aria-label={group.label} className={styles.skills}>
            {group.skills}
          </ul>
        </div>
      ))}
    </div>
  );
}

import { Tag } from "@/components/ui/Tag/Tag";

import styles from "./ExperienceDetails.module.scss";

/** One position as the résumé shows it. The route formats the dates into `period`. */
export interface DetailedPosition {
  id: string;
  role: string;
  organization: string;
  period: string;
  location?: string;
  employmentType?: string;
  description?: string;
  achievements?: string[];
  technologies?: string[];
}

interface ExperienceDetailsProps {
  positions: DetailedPosition[];
  labels: { achievements: string; technologies: string };
}

/**
 * The résumé's full work history, most recent first. Each position shows only
 * the details it has. The overview uses the compact ExperienceTimeline instead,
 * from the same records.
 */
export function ExperienceDetails({ positions, labels }: ExperienceDetailsProps) {
  return (
    <ol className={styles.positions}>
      {positions.map((position) => {
        const facts = [position.organization, position.location, position.employmentType].filter(
          (fact): fact is string => Boolean(fact),
        );

        return (
          <li key={position.id} className={styles.position}>
            <div className={styles.header}>
              <h3 className={styles.role}>{position.role}</h3>
              <p className={styles.period}>{position.period}</p>
            </div>
            <p className={styles.facts}>
              {facts.map((fact, index) => (
                // Facts are a short fixed list for one position; their order never changes.
                <span key={`${index}-${fact}`} className={styles.fact}>
                  {fact}
                </span>
              ))}
            </p>
            {position.description ? (
              <p className={styles.description}>{position.description}</p>
            ) : null}
            {position.achievements && position.achievements.length > 0 ? (
              <ul aria-label={labels.achievements} className={styles.achievements}>
                {position.achievements.map((achievement) => (
                  <li key={achievement}>{achievement}</li>
                ))}
              </ul>
            ) : null}
            {position.technologies && position.technologies.length > 0 ? (
              <ul aria-label={labels.technologies} className={styles.technologies}>
                {position.technologies.map((technology) => (
                  <li key={technology}>
                    <Tag>{technology}</Tag>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

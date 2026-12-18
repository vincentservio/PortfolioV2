import type { EngineeringPractices, Practice, PracticeIllustration, ResumeIcon } from "./schemas";

// The Engineering practices topics (REVAMP_07.1) only arrange the practice
// records for the screen: a group may show several related records in one row,
// but every title, description and tag stays the record's own. The printed
// résumé lists the records themselves, once each (PracticeCatalog).

/** One row of a topic, ready to show. */
export interface PracticeGroupView {
  /** Stable within its topic: the ids of the practices it shows. */
  id: string;
  title: string;
  summary?: string;
  /** Supporting terms shown under the summary; empty in a curated topic. */
  terms: string[];
  illustration: PracticeIllustration;
  icon?: ResumeIcon;
}

/** One topic button and its rows. */
export interface PracticeTopicView {
  id: string;
  label: string;
  name: string;
  groups: PracticeGroupView[];
}

/**
 * The supporting terms of a row that shows these practices: the title of every
 * practice after the first (whose title is the row's title), then their tags,
 * in order. Nothing a record says is left out.
 */
export function listGroupTerms(practices: Pick<Practice, "title" | "tags">[]): string[] {
  return practices.flatMap((practice, index) => [
    ...(index === 0 ? [] : [practice.title]),
    ...(practice.tags ?? []),
  ]);
}

/**
 * The topics with each group's practices looked up and combined for display.
 * The schema has already checked every reference, so a missing id cannot occur;
 * it would simply be skipped.
 */
export function resolvePracticeTopics({
  categories,
  topics,
}: Pick<EngineeringPractices, "categories" | "topics">): PracticeTopicView[] {
  const practicesById = new Map(
    categories.flatMap((category) => category.practices).map((practice) => [practice.id, practice]),
  );

  return topics.map((topic) => {
    // A curated topic (Highlights) names its rows itself and shows no terms.
    const isCurated = topic.category === undefined;
    return {
      id: topic.id,
      label: topic.label,
      name: topic.name,
      groups: topic.groups.map((group) => {
        const practices = group.practices.flatMap((id) => practicesById.get(id) ?? []);
        const descriptions = practices.flatMap((practice) =>
          practice.description ? [practice.description] : [],
        );
        return {
          id: group.practices.join("+"),
          title: group.title ?? practices[0]?.title ?? "",
          summary: group.summary ?? (descriptions.length > 0 ? descriptions.join(" ") : undefined),
          terms: isCurated ? [] : listGroupTerms(practices),
          illustration: group.illustration,
          icon: group.icon,
        };
      }),
    };
  });
}

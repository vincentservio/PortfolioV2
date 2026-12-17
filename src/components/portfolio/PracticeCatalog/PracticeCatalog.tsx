import { PracticeNotes } from "@/components/portfolio/PracticeNotes/PracticeNotes";
import type { PracticeCategory } from "@/lib/content/schemas";

import styles from "./PracticeCatalog.module.scss";

interface PracticeCatalogProps {
  /** Every practice record, in its category (empty categories already left out). */
  categories: PracticeCategory[];
  /** The accessible name of each practice's list of related practices. */
  tagsLabel: string;
}

/**
 * The complete list of engineering practices, each once, under its category:
 * what the printed résumé shows in place of the interactive topics. It is not
 * displayed on screen (so it is not announced or focusable there either).
 */
export function PracticeCatalog({ categories, tagsLabel }: PracticeCatalogProps) {
  return (
    <div className={styles.catalog}>
      {categories.map((category) => (
        <div key={category.id}>
          <p className={styles.label}>{category.label}</p>
          <PracticeNotes
            label={category.label}
            practices={category.practices}
            tagsLabel={tagsLabel}
          />
        </div>
      ))}
    </div>
  );
}

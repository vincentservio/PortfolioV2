import { ArrowRight } from "lucide-react";

import type { ProjectArchitecture } from "@/lib/content/schemas";

import styles from "./ArchitectureDiagram.module.scss";

const CAPTION_ID = "architecture-diagram-caption";

type ArchitectureDiagramProps = ProjectArchitecture;

/**
 * A static data-flow diagram: an ordered list of stages, left to right on wide
 * screens and top to bottom on narrow ones. Built from HTML, so screen readers
 * hear it as a numbered list named by its caption.
 */
export function ArchitectureDiagram({ caption, stages }: ArchitectureDiagramProps) {
  return (
    <figure aria-labelledby={CAPTION_ID} className={styles.figure}>
      <ol className={styles.stages}>
        {stages.map((stage, index) => (
          <li key={stage.name} className={styles.stage}>
            <div className={styles.box}>
              <p className={styles.name}>{stage.name}</p>
              <p className={styles.description}>{stage.description}</p>
            </div>
            {index < stages.length - 1 ? <ArrowRight className={styles.arrow} size={18} /> : null}
          </li>
        ))}
      </ol>
      <figcaption id={CAPTION_ID} className={styles.caption}>
        {caption}
      </figcaption>
    </figure>
  );
}

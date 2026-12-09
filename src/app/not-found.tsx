import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { getErrorsCopy } from "@/lib/content/loadContent";

import styles from "./not-found.module.scss";

const TITLE_ID = "not-found-title";

export function generateMetadata(): Metadata {
  const { title, description } = getErrorsCopy().notFound;
  return { title, description };
}

// The root not-found page: every unknown address, including a project,
// demonstration or article slug that is not in content/data/. It renders inside
// the root layout, so the header, navigation and footer stay in place. The static
// export writes it to out/404.html; serving that file is the host's job.
export default function NotFound() {
  const copy = getErrorsCopy().notFound;

  return (
    <div className={styles.page}>
      {/* Open and centered (V2): no card around a short message. */}
      <section aria-labelledby={TITLE_ID} className={styles.content}>
        <p className={styles.code}>{copy.code}</p>
        <h1 id={TITLE_ID} className={styles.title}>
          {copy.title}
        </h1>
        <p className={styles.description}>{copy.description}</p>
        <div className={styles.actions}>
          <ButtonLink href={copy.overviewAction.href} variant="primary">
            {copy.overviewAction.label}
          </ButtonLink>
          <ButtonLink href={copy.projectsAction.href} variant="secondary">
            {copy.projectsAction.label}
            <ArrowRight size={16} />
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}

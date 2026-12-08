import { UserRound } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import type { Portrait, Profile } from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./ProfileHero.module.scss";

const HEADLINE_ID = "profile-headline";

interface ProfileHeroProps {
  headline: string;
  /** Optional words of the headline shown in the accent color. They must appear in the headline. */
  headlineHighlight?: string | undefined;
  introduction: string;
  availability: Profile["availability"];
  portrait: Portrait;
  /** Shown in the frame while there is no real photograph. */
  portraitPlaceholderLabel: string;
  /** The calls to action, such as ButtonLinks. */
  actions: ReactNode;
  className?: string;
}

/**
 * The headline as text, with the highlighted words wrapped in a span. The span
 * changes only the color, so the heading's accessible name is the whole sentence.
 * A highlight that does not appear in the headline (the schema prevents it) is ignored.
 */
function renderHeadline(headline: string, highlight: string | undefined): ReactNode {
  const start = highlight ? headline.indexOf(highlight) : -1;
  if (!highlight || start === -1) return headline;
  const end = start + highlight.length;
  return (
    <>
      {headline.slice(0, start)}
      <span className={styles.highlight}>{highlight}</span>
      {headline.slice(end)}
    </>
  );
}

/**
 * The homepage introduction: portrait, availability, the page's h1 and the main
 * calls to action. V2 shows it open, on the page background, without a card.
 */
export function ProfileHero({
  headline,
  headlineHighlight,
  introduction,
  availability,
  portrait,
  portraitPlaceholderLabel,
  actions,
  className,
}: ProfileHeroProps) {
  return (
    <section aria-labelledby={HEADLINE_ID} className={joinClassNames(styles.hero, className)}>
      <div className={styles.portraitFrame}>
        {portrait.src ? (
          // Static export has no image optimization server, so the file is served as is.
          <Image
            src={portrait.src}
            alt={portrait.alt}
            width={480}
            height={320}
            unoptimized
            priority
            className={styles.portrait}
          />
        ) : (
          <div className={styles.portraitPlaceholder}>
            <UserRound size={40} />
            <span>{portraitPlaceholderLabel}</span>
          </div>
        )}
      </div>

      <div className={styles.text}>
        <p className={styles.availability}>
          <span
            aria-hidden="true"
            className={joinClassNames(
              styles.availabilityDot,
              availability.isOpenToOpportunities && styles.isOpen,
            )}
          />
          {availability.label}
        </p>
        <h1 id={HEADLINE_ID} className={styles.headline}>
          {renderHeadline(headline, headlineHighlight)}
        </h1>
        <p className={styles.introduction}>{introduction}</p>
      </div>

      <div className={styles.actions}>{actions}</div>
    </section>
  );
}

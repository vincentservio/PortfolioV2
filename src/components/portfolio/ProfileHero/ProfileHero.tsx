import { UserRound } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card/Card";
import type { Portrait, Profile } from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./ProfileHero.module.scss";

const HEADLINE_ID = "profile-headline";

interface ProfileHeroProps {
  headline: string;
  introduction: string;
  availability: Profile["availability"];
  portrait: Portrait;
  /** Shown in the frame while there is no real photograph. */
  portraitPlaceholderLabel: string;
  /** The calls to action, such as ButtonLinks. */
  actions: ReactNode;
  className?: string;
}

/** The homepage introduction: portrait, availability, the page's h1 and the main calls to action. */
export function ProfileHero({
  headline,
  introduction,
  availability,
  portrait,
  portraitPlaceholderLabel,
  actions,
  className,
}: ProfileHeroProps) {
  return (
    <Card as="section" aria-labelledby={HEADLINE_ID} className={className}>
      <div className={styles.layout}>
        <div className={styles.portraitFrame}>
          {portrait.src ? (
            // Static export has no image optimization server, so the file is served as is.
            <Image
              src={portrait.src}
              alt={portrait.alt}
              width={400}
              height={480}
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
            {headline}
          </h1>
          <p className={styles.introduction}>{introduction}</p>
        </div>

        <div className={styles.actions}>{actions}</div>
      </div>
    </Card>
  );
}

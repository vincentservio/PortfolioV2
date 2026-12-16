import { ArrowUpRight, Link2, Mail } from "lucide-react";

import type { SocialLink } from "@/lib/content/schemas";

import styles from "./ContactMethods.module.scss";

interface ContactMethodsProps {
  /** Validated destinations from content/data/socials.yaml; null means not set yet. */
  methods: SocialLink[];
  /** Shown in place of a method whose destination is not set yet. */
  unavailableLabel: string;
}

/**
 * Direct ways to get in touch, one per row. A method without a real destination
 * is shown as text marked unavailable, never as a link that goes nowhere.
 * Email opens the visitor's own mail app; nothing is sent from this site.
 */
export function ContactMethods({ methods, unavailableLabel }: ContactMethodsProps) {
  return (
    <ul className={styles.methods}>
      {methods.map((method) => {
        const isEmail = method.href?.startsWith("mailto:") ?? false;
        // A decorative tile beside the label (V2): mail for email, a link for profiles.
        // lucide-react has no brand icons, and no logo dependency is added.
        const TileIcon = isEmail ? Mail : Link2;
        const shownDestination = method.href?.replace(/^mailto:/, "").replace(/^https:\/\//, "");

        return (
          <li key={method.id} className={styles.method}>
            <span className={styles.tile} aria-hidden="true">
              <TileIcon size={20} />
            </span>
            <div className={styles.text}>
              <p className={styles.label}>{method.label}</p>
              {method.href ? (
                <a href={method.href} className={styles.link}>
                  <span className={styles.destination}>{shownDestination}</span>
                  <ArrowUpRight size={16} className={styles.icon} />
                </a>
              ) : (
                <p className={styles.unavailable}>{unavailableLabel}</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

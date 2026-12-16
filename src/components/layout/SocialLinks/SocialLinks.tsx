import { ArrowUpRight, Mail } from "lucide-react";

import type { SocialLink } from "@/lib/content/schemas";

import styles from "./SocialLinks.module.scss";

interface SocialLinksProps {
  /** The accessible name of the list, e.g. "Professional links". */
  label: string;
  /** Shown next to a link whose destination is not known yet. */
  unavailableLabel: string;
  links: SocialLink[];
}

/**
 * Professional profile and contact links. A link without a destination is shown
 * as plain text marked unavailable, never as a link that goes nowhere.
 */
export function SocialLinks({ label, unavailableLabel, links }: SocialLinksProps) {
  if (links.length === 0) return null;

  return (
    <ul aria-label={label} className={styles.list}>
      {links.map((link) => (
        <li key={link.id}>
          {link.href ? (
            <a href={link.href} className={styles.link}>
              {/* An email address opens a message, not another site, so it gets an envelope. */}
              {link.href.startsWith("mailto:") ? <Mail size={16} /> : null}
              {link.label}
              {link.href.startsWith("mailto:") ? null : <ArrowUpRight size={16} />}
            </a>
          ) : (
            <span className={styles.unavailable}>
              {link.label}
              <span className={styles.unavailableNote}>{unavailableLabel}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

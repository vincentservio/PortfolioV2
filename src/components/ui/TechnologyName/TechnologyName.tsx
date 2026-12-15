import Image from "next/image";

import styles from "./TechnologyName.module.scss";

const LOGO_SIZE = 20;

/** How a skill is identified beside its name, as the content loader resolves it. */
export interface TechnologyVisual {
  name: string;
  /** A local SVG in public/images/technologies/, or null to show the name only. */
  logoSrc: string | null;
  /** "logo": the technology's own logo. "icon": a neutral concept icon. */
  kind?: "logo" | "icon" | null;
  /** The project home page the logo links to (its owner allows the logo only as a link). */
  link?: string | null;
  /** The trademark symbol its owner requires beside the logo (™ or ®). */
  symbol?: string | null;
}

/**
 * A technology's name with its logo or neutral icon on the left, used by the
 * overview's core skills and the résumé's technical skills. The image is
 * decorative (empty alt text), because the name beside it already says what it is.
 */
export function TechnologyName({ name, logoSrc, kind, link, symbol }: TechnologyVisual) {
  if (!logoSrc) {
    // Text only: an empty slot keeps the name in line with the others.
    return (
      <span className={styles.technology}>
        <span className={styles.emptySlot} aria-hidden="true" />
        <span className={styles.name}>{name}</span>
      </span>
    );
  }

  // A local file served as is (static export); never fetched from another site.
  const image = (
    <Image
      src={logoSrc}
      alt=""
      width={LOGO_SIZE}
      height={LOGO_SIZE}
      unoptimized
      className={styles.logo}
    />
  );

  return (
    <span className={styles.technology} data-visual={kind ?? "logo"}>
      <span className={styles.mark}>
        {link ? (
          // Some foundations allow their logo only as a link to the project's
          // home page. It is named after the skill, like the text beside it.
          <a href={link} aria-label={name} className={styles.logoLink}>
            {image}
          </a>
        ) : (
          image
        )}
        {/* Drawn by CSS from data-symbol, so the item's text stays the skill name alone. */}
        {symbol ? <span className={styles.symbol} data-symbol={symbol} aria-hidden="true" /> : null}
      </span>
      <span className={styles.name}>{name}</span>
    </span>
  );
}

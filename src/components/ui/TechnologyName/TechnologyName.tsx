import Image from "next/image";

import styles from "./TechnologyName.module.scss";

const LOGO_SIZE = 20;

interface TechnologyNameProps {
  name: string;
  /** A local SVG in public/images/technologies/, or null to show the name only. */
  logoSrc: string | null;
}

/**
 * A technology's name with its logo on the left when one is configured, used by
 * the overview's core skills and the résumé's technical skills. The logo is
 * decorative (empty alt text), because the name beside it already says what it is.
 */
export function TechnologyName({ name, logoSrc }: TechnologyNameProps) {
  return (
    <span className={styles.technology}>
      {logoSrc ? (
        // A local file served as is (static export); never fetched from another site.
        <Image
          src={logoSrc}
          alt=""
          width={LOGO_SIZE}
          height={LOGO_SIZE}
          unoptimized
          className={styles.logo}
        />
      ) : null}
      <span className={styles.name}>{name}</span>
    </span>
  );
}

import { Container } from "@/components/layout/Container/Container";
import { SocialLinks } from "@/components/layout/SocialLinks/SocialLinks";
import type { SocialLink } from "@/lib/content/schemas";

import styles from "./Footer.module.scss";

interface FooterProps {
  name: string;
  socialLinksLabel: string;
  unavailableLinkLabel: string;
  socialLinks: SocialLink[];
}

/** The site footer: the owner's name and professional links. */
export function Footer({ name, socialLinksLabel, unavailableLinkLabel, socialLinks }: FooterProps) {
  return (
    <footer className={styles.footer}>
      <Container className={styles.inner}>
        <p className={styles.name}>{name}</p>
        <SocialLinks
          label={socialLinksLabel}
          unavailableLabel={unavailableLinkLabel}
          links={socialLinks}
        />
      </Container>
    </footer>
  );
}

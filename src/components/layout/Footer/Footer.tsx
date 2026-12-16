import Link from "next/link";

import { Container } from "@/components/layout/Container/Container";
import { SocialLinks } from "@/components/layout/SocialLinks/SocialLinks";
import type { SocialLink } from "@/lib/content/schemas";

import styles from "./Footer.module.scss";

interface FooterProps {
  name: string;
  socialLinksLabel: string;
  unavailableLinkLabel: string;
  socialLinks: SocialLink[];
  /** The link to the technology logo credits; omitted when no logo needs one. */
  logoCreditsLink?: { label: string; href: string };
}

/** The site footer: the owner's name, the logo credits link and professional links. */
export function Footer({
  name,
  socialLinksLabel,
  unavailableLinkLabel,
  socialLinks,
  logoCreditsLink,
}: FooterProps) {
  return (
    <footer className={styles.footer}>
      <Container className={styles.inner}>
        <div className={styles.identity}>
          <p className={styles.name}>{name}</p>
          {logoCreditsLink ? (
            <Link href={logoCreditsLink.href} className={styles.credits}>
              {logoCreditsLink.label}
            </Link>
          ) : null}
        </div>
        <SocialLinks
          label={socialLinksLabel}
          unavailableLabel={unavailableLinkLabel}
          links={socialLinks}
        />
      </Container>
    </footer>
  );
}

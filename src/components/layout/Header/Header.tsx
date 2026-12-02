import { Mail } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/Container/Container";
import { PrimaryNavigation } from "@/components/layout/PrimaryNavigation/PrimaryNavigation";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import type { NavigationCopy } from "@/lib/content/schemas";
import { getInitials } from "@/lib/initials";

import styles from "./Header.module.scss";

interface HeaderProps {
  name: string;
  professionalTitle: string;
  navigation: NavigationCopy["primaryNavigation"];
  contactAction: NavigationCopy["contactAction"];
}

/** The site header: identity, primary navigation and the contact action. */
export function Header({ name, professionalTitle, navigation, contactAction }: HeaderProps) {
  return (
    <header className={styles.header}>
      <Container className={styles.inner}>
        <Link href="/" className={styles.identity}>
          {/* Decorative: the name beside it is the link's accessible name. */}
          <span className={styles.mark} aria-hidden="true">
            {getInitials(name)}
          </span>
          <span className={styles.nameGroup}>
            <span className={styles.name}>{name}</span>
            <span className={styles.professionalTitle}>{professionalTitle}</span>
          </span>
        </Link>
        <PrimaryNavigation label={navigation.label} items={navigation.items} />
        <ButtonLink href={contactAction.href} variant="accent" className={styles.contactAction}>
          <Mail size={16} />
          {contactAction.label}
        </ButtonLink>
      </Container>
    </header>
  );
}

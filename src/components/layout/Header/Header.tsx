import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/Container/Container";
import { PrimaryNavigation } from "@/components/layout/PrimaryNavigation/PrimaryNavigation";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import type { NavigationCopy } from "@/lib/content/schemas";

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
          <span className={styles.name}>{name}</span>
          <span className={styles.professionalTitle}>{professionalTitle}</span>
        </Link>
        <PrimaryNavigation label={navigation.label} items={navigation.items} />
        <ButtonLink href={contactAction.href} variant="primary" className={styles.contactAction}>
          {contactAction.label}
          <ArrowUpRight size={16} />
        </ButtonLink>
      </Container>
    </header>
  );
}

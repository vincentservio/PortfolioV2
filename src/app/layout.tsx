import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import type { ReactNode } from "react";

import { Container } from "@/components/layout/Container/Container";
import { Footer } from "@/components/layout/Footer/Footer";
import { Header } from "@/components/layout/Header/Header";
import { SkipLink } from "@/components/layout/SkipLink/SkipLink";
import {
  getCommonCopy,
  getLogoCredits,
  getNavigationCopy,
  getProfile,
  getSocialLinks,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { LOGO_CREDITS_PATH } from "@/lib/content/schemas";

import { geistSans } from "./fonts";
import styles from "./layout.module.scss";
import "@/styles/globals.scss";

const MAIN_CONTENT_ID = "main-content";

export function generateMetadata(): Metadata {
  const { metadata } = formatContentForDisplay(getCommonCopy());
  return {
    title: { default: metadata.title, template: metadata.titleTemplate },
    description: metadata.description,
  };
}

// "cover" lets the page extend under the phone's rounded corners and home
// indicator. env(safe-area-inset-*) in the stylesheets then keeps content clear of them.
export const viewport: Viewport = { viewportFit: "cover" };

// The smart application shell: it loads the shared content once and passes it
// to the presentational Header and Footer as props.
export default function RootLayout({ children }: { children: ReactNode }) {
  const commonCopy = getCommonCopy();
  const navigationCopy = getNavigationCopy();
  // Placeholder markers are shown as their short descriptions ("Your Name").
  const profile = formatContentForDisplay(getProfile());
  const socialLinks = getSocialLinks();

  return (
    <html lang="en" className={`${geistSans.variable} ${GeistMono.variable}`}>
      <body className={styles.body}>
        <SkipLink label={commonCopy.skipLinkLabel} targetId={MAIN_CONTENT_ID} />
        <Header
          name={profile.name}
          professionalTitle={profile.professionalTitle}
          navigation={navigationCopy.primaryNavigation}
          contactAction={navigationCopy.contactAction}
        />
        {/* tabIndex={-1} lets the skip link move keyboard focus into main. */}
        <main id={MAIN_CONTENT_ID} tabIndex={-1} className={styles.main}>
          <Container>{children}</Container>
        </main>
        <Footer
          name={profile.name}
          socialLinksLabel={commonCopy.footer.socialLinksLabel}
          unavailableLinkLabel={commonCopy.footer.unavailableLinkLabel}
          socialLinks={socialLinks}
          logoCreditsLink={
            getLogoCredits().length > 0
              ? { label: commonCopy.footer.logoCreditsLabel, href: LOGO_CREDITS_PATH }
              : undefined
          }
        />
      </body>
    </html>
  );
}

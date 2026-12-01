import Link from "next/link";
import type { ComponentProps } from "react";

import { isInternalPath } from "@/lib/destinations";

import { getButtonClassName, type ButtonVariant } from "./Button";

type ButtonLinkProps = Omit<ComponentProps<"a">, "style" | "href"> & {
  /**
   * An internal path ("/resume"), an https:// URL or a mailto: address. Destinations
   * from content are validated at the content boundary (src/lib/destinations.ts).
   */
  href: string;
  variant?: ButtonVariant;
};

/**
 * A link that looks like a button. Internal paths use next/link for client-side
 * navigation; external URLs (https:, mailto:) use a plain anchor and open in the same tab.
 */
export function ButtonLink({
  href,
  variant = "secondary",
  className,
  children,
  ...linkProps
}: ButtonLinkProps) {
  const linkClassName = getButtonClassName(variant, className);

  // A download (such as the résumé PDF) is a file, not a page, so it always
  // uses a plain anchor: next/link would try to navigate to it client-side.
  if (isInternalPath(href) && !linkProps.download) {
    return (
      <Link href={href} className={linkClassName} {...linkProps}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className={linkClassName} {...linkProps}>
      {children}
    </a>
  );
}

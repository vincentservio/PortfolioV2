"use client";

// A client component only because it reads the current path to mark the active
// link. During the static export, Next.js prerenders aria-current into each page's HTML.

import { BookOpen, CirclePlay, FileText, House, Layers, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavigationItem } from "@/lib/content/schemas";

import styles from "./PrimaryNavigation.module.scss";

// Icons belong to presentation, so they are mapped here, not stored in YAML.
// The Record type makes TypeScript fail if a navigation id has no icon.
const NAVIGATION_ICONS: Record<NavigationItem["id"], LucideIcon> = {
  overview: House,
  projects: Layers,
  demos: CirclePlay,
  writing: BookOpen,
  resume: FileText,
};

/** True when `href` is the current page or one of its child pages ("/projects/example"). */
export function isCurrentPath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface PrimaryNavigationProps {
  label: string;
  items: NavigationItem[];
}

/**
 * The site's only navigation menu. CSS shows it inline in the header on desktop
 * and as a fixed bottom tab bar on smaller screens, so the links exist once in the DOM.
 */
export function PrimaryNavigation({ label, items }: PrimaryNavigationProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className={styles.navigation}>
      <ul className={styles.list}>
        {items.map((item) => {
          const Icon = NAVIGATION_ICONS[item.id];
          const isCurrent = isCurrentPath(pathname, item.href);

          return (
            <li key={item.id} className={styles.item}>
              <Link
                href={item.href}
                className={styles.link}
                aria-current={isCurrent ? "page" : undefined}
              >
                <Icon className={styles.icon} size={20} />
                <span className={styles.label}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

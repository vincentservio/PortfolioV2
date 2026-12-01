import { Download } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";

import styles from "./ResumeDownload.module.scss";

interface ResumeDownloadProps {
  /** The validated public path of the PDF, or null when none is configured. */
  href: string | null;
  label: string;
  /** Shown instead of the action when there is no PDF, so no download is promised. */
  unavailableMessage: string;
}

/**
 * The résumé PDF download, or a plain note when no PDF exists yet. A native
 * anchor with the download attribute: no JavaScript, ordinary keyboard behavior.
 */
export function ResumeDownload({ href, label, unavailableMessage }: ResumeDownloadProps) {
  if (!href) return <p className={styles.unavailable}>{unavailableMessage}</p>;

  return (
    <ButtonLink href={href} variant="primary" download>
      <Download size={16} />
      {label}
    </ButtonLink>
  );
}

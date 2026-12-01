import styles from "./SkipLink.module.scss";

interface SkipLinkProps {
  label: string;
  /** The id of the element to jump to (the main landmark). */
  targetId: string;
}

/** The first focusable element on every page. It stays off-screen until it is focused. */
export function SkipLink({ label, targetId }: SkipLinkProps) {
  return (
    <a href={`#${targetId}`} className={styles.skipLink}>
      {label}
    </a>
  );
}

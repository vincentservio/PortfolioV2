/** Joins CSS class names, skipping empty values: joinClassNames(styles.card, isWide && styles.wide). */
export function joinClassNames(...classNames: (string | false | null | undefined)[]): string {
  return classNames.filter(Boolean).join(" ");
}

// Display formatting for the dates in content: months (YYYY-MM) and years (YYYY).
// Anything else, such as a placeholder already shortened for display, is shown as written.

const YEAR_MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** "2022-03" → "Mar 2022" (in the given locale). Other text is returned unchanged. */
export function formatYearMonth(value: string, locale: string): string {
  const match = YEAR_MONTH.exec(value);
  if (!match) return value;
  // UTC, so the month never shifts with the visitor's time zone.
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** "2022-03" to "present" → "Mar 2022 – Present". */
export function formatPeriod(
  start: string,
  end: string,
  labels: { present: string; locale: string },
): string {
  const endText = end === "present" ? labels.present : formatYearMonth(end, labels.locale);
  return `${formatYearMonth(start, labels.locale)} – ${endText}`;
}

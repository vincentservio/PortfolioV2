// Placeholders use a reserved marker: "[PLACEHOLDER: Description]". The marker
// can fill a whole value ("[PLACEHOLDER: Your Name]") or part of one
// ("Jane Doe — [PLACEHOLDER: Professional Title]").
//
// Ordinary bracketed text such as "API_KEY=[REDACTED]", "array[index]" or a
// Markdown link is real content and is never treated as a placeholder.
//
// Matching is case-insensitive and also catches a malformed marker such as
// "[placeholder]" or "[PLACEHOLDER Your Name]", so a typo cannot slip past the
// release check.
const PLACEHOLDER_PATTERN = /\[\s*PLACEHOLDER\b[^\]]*\]/i;

export function containsPlaceholder(text: string): boolean {
  return PLACEHOLDER_PATTERN.test(text);
}

/**
 * The line numbers (from 1) on which a placeholder marker starts in a longer
 * text. It searches the whole text, not each line, so a marker that continues
 * on the next line is still found.
 */
export function findPlaceholderLineNumbers(text: string): number[] {
  const markers = text.matchAll(new RegExp(PLACEHOLDER_PATTERN, "gi"));
  const lineNumbers = Array.from(
    markers,
    (marker) => text.slice(0, marker.index).split("\n").length,
  );
  return [...new Set(lineNumbers)];
}

// Display only, never validation: the same marker, matched globally, capturing
// its description so "[PLACEHOLDER: Job Title]" can be shown as "Job Title".
const PLACEHOLDER_DESCRIPTION_PATTERN = /\[\s*PLACEHOLDER\b:?\s*([^\]]*)\]/gi;

/**
 * Replaces every placeholder marker in a text with its short description, so a
 * development page shows "Job Title at Company Name" instead of long bracketed
 * markers. A marker without a description is left as it is. The stored content,
 * and therefore the release check, are unchanged.
 */
export function formatPlaceholdersForDisplay(text: string): string {
  return text.replace(PLACEHOLDER_DESCRIPTION_PATTERN, (marker, description: string) => {
    const shortDescription = description.trim();
    return shortDescription === "" ? marker : shortDescription;
  });
}

/**
 * Applies formatPlaceholdersForDisplay to every text value in parsed content.
 * Route components call it when they prepare props. Never validate or link with
 * its result: paths and URLs inside it are no longer the stored values.
 */
export function formatContentForDisplay<Content>(content: Content): Content {
  // The mapping keeps the shape and replaces only strings, so the result has the input's type.
  return formatValueForDisplay(content) as Content;
}

/**
 * Metrics ready to show: placeholder text shortened, and the value of every
 * metric whose claimStatus is still placeholder replaced by `placeholderValue`
 * (an em dash from content), so an unknown number is never shown as one.
 */
export function formatMetricsForDisplay<Metric extends { value: string; claimStatus: string }>(
  metrics: Metric[],
  placeholderValue: string,
): Metric[] {
  return formatContentForDisplay(metrics).map((metric) =>
    metric.claimStatus === "placeholder" ? { ...metric, value: placeholderValue } : metric,
  );
}

function formatValueForDisplay(value: unknown): unknown {
  if (typeof value === "string") return formatPlaceholdersForDisplay(value);
  if (Array.isArray(value)) return value.map(formatValueForDisplay);
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, formatValueForDisplay(entry)]),
    );
  }
  return value;
}

export interface PlaceholderField {
  fieldPath: string;
  value: string;
}

// Structured claims (metrics, projects) mark unconfirmed records with
// claimStatus: placeholder instead of a text marker (docs/CLAIMS_LEDGER.md).
function isPlaceholderClaimStatus(fieldPath: string, content: string): boolean {
  return (
    (fieldPath === "claimStatus" || fieldPath.endsWith(".claimStatus")) && content === "placeholder"
  );
}

/**
 * Recursively collects every placeholder in parsed content: text values that
 * contain a [PLACEHOLDER: …] marker, and claimStatus fields set to "placeholder".
 */
export function findPlaceholderFields(content: unknown, fieldPath = ""): PlaceholderField[] {
  if (typeof content === "string") {
    const isPlaceholder =
      containsPlaceholder(content) || isPlaceholderClaimStatus(fieldPath, content);
    return isPlaceholder ? [{ fieldPath, value: content }] : [];
  }

  if (Array.isArray(content)) {
    return content.flatMap((item, index) => findPlaceholderFields(item, `${fieldPath}[${index}]`));
  }

  if (typeof content === "object" && content !== null) {
    return Object.entries(content).flatMap(([key, value]) =>
      findPlaceholderFields(value, fieldPath ? `${fieldPath}.${key}` : key),
    );
  }

  return [];
}

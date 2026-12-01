// Case study headings. The loader reads the "## " headings from the Markdown to
// build the table of contents, and the article gives each rendered h2 the same
// id, so every table-of-contents link has a matching anchor.

export interface Heading {
  id: string;
  text: string;
}

/** "Testing strategy" → "testing-strategy". Used for both the anchor and the link. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CODE_FENCE = /^\s*(```|~~~)/;
const SECTION_HEADING = /^##\s+(.+?)\s*#*\s*$/;

/** The level-2 headings of a Markdown document, in order, skipping fenced code. */
export function extractSectionHeadings(markdown: string): Heading[] {
  const headings: Heading[] = [];
  let isInsideCodeFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (CODE_FENCE.test(line)) {
      isInsideCodeFence = !isInsideCodeFence;
      continue;
    }
    if (isInsideCodeFence) continue;

    const match = SECTION_HEADING.exec(line);
    if (match?.[1]) {
      headings.push({ id: slugifyHeading(match[1]), text: match[1] });
    }
  }
  return headings;
}

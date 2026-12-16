/**
 * The header's typographic mark: the first letter of the first and last words
 * of the configured name ("Ada Lovelace" → "AL", "Prince" → "P"). It is derived
 * from content, so the mark never needs a separate logo file. Words without a
 * letter (an emoji, "—") are skipped, and so is anything in brackets, such as
 * pronouns: "Jane Doe (she/her)" → "JD".
 */
export function getInitials(name: string): string {
  const firstLetters = name
    .replace(/\([^)]*\)|\[[^\]]*\]/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => /\p{L}/u.exec(word)?.[0])
    .filter((letter): letter is string => letter !== undefined);
  const first = firstLetters[0];
  if (!first) return "";
  const last = firstLetters.length > 1 ? firstLetters[firstLetters.length - 1] : "";
  return `${first}${last}`.toLocaleUpperCase();
}

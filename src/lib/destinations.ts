// The one destination policy for links. Content schemas use it to validate
// YAML at the boundary; ButtonLink uses isInternalPath to choose next/link.
//
// Allowed:  internal paths ("/projects"), https:// URLs, mailto: addresses.
// Rejected: protocol-relative ("//host"), backslashes, javascript:, data:,
//           http: and any other scheme, credentials in URLs, and paths that
//           a browser would rewrite (such as "/a/../b").

const INTERNAL_BASE_URL = "https://internal.invalid";

/** True for a plain application path such as "/" or "/projects/response-lab". */
export function isInternalPath(value: string): boolean {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return false;
  if (!URL.canParse(value, INTERNAL_BASE_URL)) return false;

  // The browser must resolve the path to itself on this site. This rejects
  // anything it would normalize or reinterpret: dot segments, encoded slashes,
  // spaces, queries and fragments.
  const resolved = new URL(value, INTERNAL_BASE_URL);
  return resolved.origin === INTERNAL_BASE_URL && resolved.pathname === value;
}

/** True for an https:// URL with a host, or a mailto: address. */
export function isAllowedExternalUrl(value: string): boolean {
  if (value.includes("\\") || !URL.canParse(value)) return false;

  const url = new URL(value);
  if (url.protocol === "https:") {
    return url.hostname !== "" && url.username === "" && url.password === "";
  }
  if (url.protocol === "mailto:") {
    // One plain address (name@domain.tld): no empty parts, spaces or lists.
    return EMAIL_ADDRESS.test(decodeURIComponent(url.pathname));
  }
  return false;
}

const EMAIL_ADDRESS = /^[^@\s,;]+@[^@\s,;]+\.[a-z]{2,}$/i;

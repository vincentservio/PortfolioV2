import { describe, expect, it } from "vitest";

import { isAllowedExternalUrl, isInternalPath } from "./destinations";

describe("isInternalPath", () => {
  it.each(["/", "/projects", "/projects/response-lab", "/resume"])("accepts %j", (value) => {
    expect(isInternalPath(value)).toBe(true);
  });

  it.each([
    ["a protocol-relative URL", "//evil.example/projects"],
    ["a backslash path", "/\\evil.example"],
    ["a leading backslash", "\\\\evil.example"],
    ["a dot segment the browser would rewrite", "/projects/../admin"],
    ["an encoded traversal", "/%2e%2e/admin"],
    ["a relative path", "projects"],
    ["an absolute URL", "https://example.com/projects"],
    ["a javascript: URL", "javascript:alert(1)"],
    ["whitespace", "/projects page"],
    ["a query string", "/projects?tab=1"],
    ["an empty string", ""],
  ])("rejects %s (%j)", (_description, value) => {
    expect(isInternalPath(value)).toBe(false);
  });
});

describe("isAllowedExternalUrl", () => {
  it.each([
    "https://github.com/example",
    "https://www.linkedin.com/in/example",
    "mailto:name@example.com",
    "mailto:first.last+jobs@mail.example.co.uk",
    "mailto:name@example.com?subject=Hello",
  ])("accepts %j", (value) => {
    expect(isAllowedExternalUrl(value)).toBe(true);
  });

  it.each([
    ["javascript:", "javascript:alert(1)"],
    ["data:", "data:text/html,<script>alert(1)</script>"],
    ["plain http:", "http://example.com"],
    ["an unsupported scheme", "ftp://example.com/file"],
    ["a protocol-relative URL", "//example.com"],
    ["a backslash URL", "https:\\\\example.com"],
    ["credentials in the URL", "https://user:secret@example.com"],
    ["a mailto: without an address", "mailto:"],
    ["a mailto: with only an @", "mailto:@"],
    ["a mailto: without a domain", "mailto:name@"],
    ["a mailto: without a top-level domain", "mailto:name@example"],
    ["a mailto: with two addresses", "mailto:a@example.com,b@example.com"],
    ["a mailto: with a space", "mailto:my name@example.com"],
    ["a malformed URL", "https://"],
    ["a bare domain", "example.com"],
    ["an internal path", "/projects"],
  ])("rejects %s (%j)", (_description, value) => {
    expect(isAllowedExternalUrl(value)).toBe(false);
  });
});

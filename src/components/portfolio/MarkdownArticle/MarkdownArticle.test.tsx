import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { extractSectionHeadings } from "@/lib/content/headings";

import { MarkdownArticle } from "./MarkdownArticle";

function renderArticle(markdown: string) {
  return render(
    <MarkdownArticle
      markdown={markdown}
      draftLabel="To be written"
      codeBlockLabel="Code example"
    />,
  );
}

describe("MarkdownArticle", () => {
  it("gives each section heading the anchor the table of contents links to", () => {
    const markdown = "## Testing strategy\n\nUnit tests.\n\n## Known limitations\n\nNone yet.";

    renderArticle(markdown);

    for (const heading of extractSectionHeadings(markdown)) {
      expect(screen.getByRole("heading", { level: 2, name: heading.text }).id).toBe(heading.id);
    }
  });

  it("shows a placeholder paragraph as a short, labeled draft", () => {
    const { container } = renderArticle("## Problem\n\n[PLACEHOLDER: Describe the problem.]");

    expect(screen.getByText("To be written")).toBeDefined();
    expect(screen.getByText("Describe the problem.")).toBeDefined();
    expect(container.textContent).not.toContain("[PLACEHOLDER");
  });

  it("renders ordinary bracketed technical text as written", () => {
    renderArticle("The output is `API_KEY=[REDACTED]` and array[index] stays.");

    expect(screen.queryByText("To be written")).toBeNull();
    expect(screen.getByText("API_KEY=[REDACTED]")).toBeDefined();
  });

  it("never renders raw HTML or a javascript: link from the Markdown", () => {
    const { container } = renderArticle(
      '<script>alert(1)</script>\n\n<img src="x" onerror="alert(1)">\n\n[Click](javascript:alert(1))',
    );

    expect(container.querySelector("script, img")).toBeNull();
    expect(screen.getByText("Click").getAttribute("href") ?? "").not.toContain("javascript:");
  });

  it("keeps the page's single h1 by showing a Markdown top-level heading as text", () => {
    renderArticle("# Not the page title\n\nText.");

    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
    expect(screen.getByText("Not the page title")).toBeDefined();
  });
});

describe("MarkdownArticle code", () => {
  it("makes each code block a focusable, named region so keyboard users can scroll it", () => {
    render(
      <MarkdownArticle
        markdown={'```rust\nlet text = "abc";\n```'}
        draftLabel="To be written"
        codeBlockLabel="Code example"
      />,
    );

    const codeBlock = screen.getByRole("region", { name: "Code example" });
    expect(codeBlock.tagName).toBe("PRE");
    expect(codeBlock.getAttribute("tabindex")).toBe("0");
    expect(codeBlock.textContent).toContain('let text = "abc";');
  });

  it("keeps inline code inside the paragraph and drops Markdown images", () => {
    const { container } = render(
      <MarkdownArticle
        markdown={"Call `str::is_char_boundary` first.\n\n![diagram](/images/a.png)"}
        draftLabel="To be written"
        codeBlockLabel="Code example"
      />,
    );

    expect(container.querySelector("p code")?.textContent).toBe("str::is_char_boundary");
    expect(container.querySelector("img")).toBeNull();
    expect(screen.queryByRole("region")).toBeNull();
  });
});

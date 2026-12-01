import { fireEvent, render, screen } from "@testing-library/react";
import { Copy } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "./Button";
import { ButtonLink } from "./ButtonLink";
import { IconButton } from "./IconButton";

describe("Button", () => {
  it("is a native button that does not submit forms by default", () => {
    render(<Button>Save</Button>);

    expect(screen.getByRole("button", { name: "Save" }).getAttribute("type")).toBe("button");
  });

  it("calls onClick when activated", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Save</Button>);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("uses native disabled behavior, so a disabled button ignores clicks", () => {
    const handleClick = vi.fn();
    render(
      <Button disabled onClick={handleClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });

    fireEvent.click(button);

    expect(button).toHaveProperty("disabled", true);
    expect(handleClick).not.toHaveBeenCalled();
  });
});

describe("ButtonLink", () => {
  it.each([
    ["an internal path", "/resume"],
    ["an external URL", "https://example.com/profile"],
    ["an email address", "mailto:name@example.com"],
  ])("renders %s as a real link", (_description, href) => {
    render(<ButtonLink href={href}>Open</ButtonLink>);

    expect(screen.getByRole("link", { name: "Open" }).getAttribute("href")).toBe(href);
  });

  it("is never rendered as a button", () => {
    render(<ButtonLink href="/resume">Open</ButtonLink>);

    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("IconButton", () => {
  it("takes its accessible name from the label and hides the decorative icon", () => {
    const { container } = render(<IconButton icon={Copy} label="Copy link" />);

    expect(screen.getByRole("button", { name: "Copy link" })).toBeDefined();
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});

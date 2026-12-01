import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProfileHero } from "./ProfileHero";

const baseProps = {
  headline: "I build reliable software.",
  introduction: "Full-stack engineer.",
  availability: { isOpenToOpportunities: true, label: "Open to opportunities" },
  portraitPlaceholderLabel: "Portrait coming soon",
  actions: <a href="#work">Explore my work</a>,
};

describe("ProfileHero", () => {
  it("renders the headline as the h1 and names the section with it", () => {
    render(<ProfileHero {...baseProps} portrait={{ src: null, alt: "unused" }} />);

    expect(screen.getByRole("heading", { level: 1, name: baseProps.headline })).toBeDefined();
    expect(screen.getByRole("region", { name: baseProps.headline })).toBeDefined();
    expect(screen.getByText("Open to opportunities")).toBeDefined();
    expect(screen.getByRole("link", { name: "Explore my work" })).toBeDefined();
  });

  it("shows a labeled placeholder frame, not an image, when there is no photograph", () => {
    render(<ProfileHero {...baseProps} portrait={{ src: null, alt: "Jane Doe" }} />);

    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Portrait coming soon")).toBeDefined();
  });

  it("shows the photograph with its description when one is provided", () => {
    render(
      <ProfileHero
        {...baseProps}
        portrait={{ src: "/images/portrait.jpg", alt: "Jane Doe smiling" }}
      />,
    );

    expect(screen.getByRole("img", { name: "Jane Doe smiling" })).toBeDefined();
    expect(screen.queryByText("Portrait coming soon")).toBeNull();
  });
});

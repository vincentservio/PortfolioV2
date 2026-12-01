import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { DemoMedia as DemoMediaRecord } from "@/lib/content/schemas";

import { DemoMedia } from "./DemoMedia";

const LABELS = {
  unavailable: "This recording has not been made yet.",
  noPreview: "No preview yet",
  videoFallback: "Your browser cannot play this video.",
  downloadLabel: "Download the recording",
  showAnimationLabel: "Play the animation",
};

const VIDEO: DemoMediaRecord = {
  type: "video",
  sources: ["/videos/walkthrough.webm", "/videos/walkthrough.mp4"],
  poster: "/images/walkthrough.jpg",
  captions: { src: "/videos/walkthrough.vtt", language: "en", label: "English" },
  hasAudio: true,
  duration: "1:45",
};

function renderMedia(media: DemoMediaRecord | undefined) {
  return render(<DemoMedia title="Sanitizer walkthrough" media={media} labels={LABELS} />);
}

describe("DemoMedia", () => {
  it("plays a recording with native controls, never on its own", () => {
    const { container } = renderMedia(VIDEO);
    const video = container.querySelector("video");

    expect(video).not.toBeNull();
    expect(video?.hasAttribute("controls")).toBe(true);
    expect(video?.hasAttribute("autoplay")).toBe(false);
    expect(video?.getAttribute("preload")).toBe("metadata");
    expect(video?.getAttribute("poster")).toBe(VIDEO.poster);
    expect(video?.getAttribute("aria-label")).toBe("Sanitizer walkthrough");
  });

  it("offers every encoding with its type, and the captions track", () => {
    const { container } = renderMedia(VIDEO);

    const sources = [...container.querySelectorAll("source")].map((source) => [
      source.getAttribute("src"),
      source.getAttribute("type"),
    ]);
    expect(sources).toEqual([
      ["/videos/walkthrough.webm", "video/webm"],
      ["/videos/walkthrough.mp4", "video/mp4"],
    ]);

    const track = container.querySelector("track");
    expect(track?.getAttribute("kind")).toBe("captions");
    expect(track?.getAttribute("src")).toBe("/videos/walkthrough.vtt");
    expect(track?.getAttribute("srclang")).toBe("en");
    expect(track?.getAttribute("label")).toBe("English");
  });

  it("renders no captions track when the recording relies on a transcript", () => {
    const { container } = renderMedia({ ...VIDEO, captions: undefined });

    expect(container.querySelector("track")).toBeNull();
  });

  it("gives browsers that cannot play video a download link", () => {
    renderMedia(VIDEO);

    expect(screen.getByRole("link", { name: LABELS.downloadLabel }).getAttribute("href")).toBe(
      "/videos/walkthrough.webm",
    );
  });

  it("shows an honest placeholder, with no player or controls, when there is no recording", () => {
    const { container } = renderMedia(undefined);

    expect(screen.getByText(LABELS.unavailable)).toBeDefined();
    expect(container.querySelector("video, audio, button, a")).toBeNull();
  });

  it("shows an animation's still frame first and plays it only on request", () => {
    const { container } = renderMedia({
      type: "gif",
      src: "/images/redaction.gif",
      still: "/images/redaction-still.png",
      alt: "Sensitive values being replaced",
      width: 1280,
      height: 720,
    });

    const [still, animation] = screen.getAllByRole("img", { hidden: true });
    expect(still?.getAttribute("src")).toContain("redaction-still.png");
    expect(still?.getAttribute("alt")).toBe("Sensitive values being replaced");
    expect(animation?.closest("details")?.hasAttribute("open")).toBe(false);
    expect(container.querySelector("summary")?.textContent).toBe(LABELS.showAnimationLabel);
    expect(container.querySelector("video")).toBeNull();
  });
});

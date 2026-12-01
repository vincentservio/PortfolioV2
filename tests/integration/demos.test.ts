import { describe, expect, it } from "vitest";

import {
  findMissingDemoMedia,
  getDemo,
  getDemoForProject,
  getDemos,
  getProjects,
} from "@/lib/content/loadContent";
import { findContentReferenceErrors } from "@/lib/content/releaseChecks";
import { demosSchema, type Demo } from "@/lib/content/schemas";

// Demonstration records: the schema rules, and the links to projects and to
// files in public/ that the schema alone cannot check.

const PLANNED_DEMO = {
  slug: "sanitizer-walkthrough",
  project: "clipboard-security-sanitizer",
  title: "Sanitizer walkthrough",
  summary: "Shows redaction.",
  availability: "planned",
};

const AVAILABLE_VIDEO = {
  ...PLANNED_DEMO,
  availability: "available",
  media: {
    type: "video",
    sources: ["/videos/sanitizer-walkthrough.mp4"],
    poster: "/images/sanitizer-walkthrough.jpg",
    captions: { src: "/videos/sanitizer-walkthrough.vtt", language: "en", label: "English" },
    duration: "1:45",
    hasAudio: true,
  },
};

function demoIssues(demos: object[]) {
  const result = demosSchema.safeParse({ demos });
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe("demosSchema", () => {
  it("accepts a planned demonstration with no media", () => {
    expect(demoIssues([PLANNED_DEMO])).toEqual([]);
  });

  it("accepts an available video with captions", () => {
    expect(demoIssues([AVAILABLE_VIDEO])).toEqual([]);
  });

  it("rejects an available demonstration without media", () => {
    expect(demoIssues([{ ...PLANNED_DEMO, availability: "available" }])).toContain(
      "is required when availability is available",
    );
  });

  it("rejects media on a planned demonstration, so no player appears before a recording exists", () => {
    expect(demoIssues([{ ...AVAILABLE_VIDEO, availability: "planned" }])).not.toEqual([]);
  });

  it("requires synchronized captions for a video with audio, even with a transcript", () => {
    const mediaWithoutCaptions = { ...AVAILABLE_VIDEO.media, captions: undefined };
    const message =
      "a video with audio needs synchronized captions (a transcript alone is not enough)";
    expect(demoIssues([{ ...AVAILABLE_VIDEO, media: mediaWithoutCaptions }])).toContain(message);
    expect(
      demoIssues([
        { ...AVAILABLE_VIDEO, media: mediaWithoutCaptions, transcript: "Step one, step two." },
      ]),
    ).toContain(message);
  });

  it("lets a silent video use captions or a transcript", () => {
    const silentWithoutCaptions = {
      ...AVAILABLE_VIDEO.media,
      captions: undefined,
      hasAudio: false,
    };
    expect(demoIssues([{ ...AVAILABLE_VIDEO, media: silentWithoutCaptions }])).toContain(
      "a silent video needs captions or a transcript",
    );
    expect(
      demoIssues([
        { ...AVAILABLE_VIDEO, media: silentWithoutCaptions, transcript: "Step one, step two." },
      ]),
    ).toEqual([]);
    expect(
      demoIssues([{ ...AVAILABLE_VIDEO, media: { ...AVAILABLE_VIDEO.media, hasAudio: false } }]),
    ).toEqual([]);
  });

  it("requires every video to state whether it has audio", () => {
    const mediaWithoutAudioFlag: Record<string, unknown> = { ...AVAILABLE_VIDEO.media };
    delete mediaWithoutAudioFlag.hasAudio;
    expect(demoIssues([{ ...AVAILABLE_VIDEO, media: mediaWithoutAudioFlag }])).not.toEqual([]);
  });

  it("rejects a duplicate slug", () => {
    expect(demoIssues([PLANNED_DEMO, PLANNED_DEMO])).toContain(
      'duplicate slug "sanitizer-walkthrough"',
    );
  });

  it.each([
    ["an unsupported media type", { type: "youtube", src: "https://youtube.com/watch?v=1" }],
    ["a remote video", { ...AVAILABLE_VIDEO.media, sources: ["https://cdn.example.com/a.mp4"] }],
    ["path traversal", { ...AVAILABLE_VIDEO.media, sources: ["/videos/../../secret.mp4"] }],
    ["a private filesystem path", { ...AVAILABLE_VIDEO.media, sources: ["C:/Users/me/demo.mp4"] }],
    ["the wrong folder", { ...AVAILABLE_VIDEO.media, sources: ["/images/demo.mp4"] }],
    ["an unsupported format", { ...AVAILABLE_VIDEO.media, sources: ["/videos/demo.avi"] }],
    ["a poster in the wrong folder", { ...AVAILABLE_VIDEO.media, poster: "/videos/poster.jpg" }],
    ["a malformed duration", { ...AVAILABLE_VIDEO.media, duration: "about two minutes" }],
    [
      "captions that are not WebVTT",
      {
        ...AVAILABLE_VIDEO.media,
        captions: { ...AVAILABLE_VIDEO.media.captions, src: "/videos/a.srt" },
      },
    ],
  ])("rejects %s", (_description, media) => {
    expect(demoIssues([{ ...AVAILABLE_VIDEO, media }])).not.toEqual([]);
  });

  it("requires alternative text and a still frame for an animation", () => {
    const gif = { type: "gif", src: "/images/demo.gif", width: 1280, height: 720 };
    expect(demoIssues([{ ...AVAILABLE_VIDEO, media: gif }])).not.toEqual([]);
    expect(
      demoIssues([
        {
          ...AVAILABLE_VIDEO,
          media: { ...gif, still: "/images/demo-still.png", alt: "Redaction in progress" },
        },
      ]),
    ).toEqual([]);
  });
});

describe("demonstration content", () => {
  it("links every demonstration to a real project and every file to public/", () => {
    expect(findContentReferenceErrors()).toEqual([]);
  });

  it("resolves demonstrations by slug and by project", () => {
    for (const demo of getDemos()) {
      expect(getDemo(demo.slug)?.title).toBe(demo.title);
    }
    expect(getDemo("does-not-exist")).toBeUndefined();

    // A project may have no demonstration, but every demonstration has a project.
    const projectSlugs = getProjects().projects.map((project) => project.slug);
    for (const { project } of getDemos()) {
      expect(projectSlugs).toContain(project);
      expect(getDemoForProject(project)?.project).toBe(project);
    }
    expect(getDemoForProject("does-not-exist")).toBeUndefined();
  });

  it("names each media file that is missing from public/", () => {
    // Names no real recording would use, so these files never exist in public/.
    const media = {
      ...AVAILABLE_VIDEO.media,
      sources: ["/videos/vitest-missing-file.mp4"],
      poster: "/images/vitest-missing-file.jpg",
      captions: { ...AVAILABLE_VIDEO.media.captions, src: "/videos/vitest-missing-file.vtt" },
    };
    const demo = demosSchema.parse({ demos: [{ ...AVAILABLE_VIDEO, media }] }).demos[0] as Demo;

    expect(findMissingDemoMedia([demo])).toEqual([
      'content/data/demos.yaml: demos[0] refers to "/videos/vitest-missing-file.mp4", which is not in public/',
      'content/data/demos.yaml: demos[0] refers to "/images/vitest-missing-file.jpg", which is not in public/',
      'content/data/demos.yaml: demos[0] refers to "/videos/vitest-missing-file.vtt", which is not in public/',
    ]);
  });
});

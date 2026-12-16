import { z } from "zod";

import { findDuplicates, identifier, linkAction, requiredText, uniqueTextList } from "./shared";

// Recorded demonstrations (BUILD_ORDER_05). Media files live in public/ and are
// referenced by their public path. Each pattern allows one folder, a kebab-case
// file name and known extensions, so remote URLs, private paths and "../" are rejected.
function publicFile(folder: "videos" | "images", extensions: string[]) {
  const pattern = new RegExp(`^/${folder}/[a-z0-9]+(?:-[a-z0-9]+)*\\.(?:${extensions.join("|")})$`);
  return z
    .string()
    .regex(
      pattern,
      `must be a kebab-case file in public/${folder}/ ending in .${extensions.join(", .")}`,
    );
}

const DEMO_DURATION = /^\d{1,2}:[0-5]\d$/;

const videoMediaSchema = z.strictObject({
  type: z.literal("video"),
  // One or two encodings of the same recording; the browser plays the first it supports.
  sources: z
    .array(publicFile("videos", ["mp4", "webm"]))
    .min(1)
    .max(2)
    .refine((sources) => new Set(sources).size === sources.length, "must not repeat a file"),
  poster: publicFile("images", ["jpg", "jpeg", "png", "webp"]).optional(),
  captions: z
    .strictObject({
      src: publicFile("videos", ["vtt"]),
      language: z.string().regex(/^[a-z]{2}(?:-[A-Z]{2})?$/, "must be a language code such as en"),
      label: requiredText,
    })
    .optional(),
  duration: z.string().regex(DEMO_DURATION, "must be minutes:seconds, for example 1:45"),
  // Whether the recording has an audio track with meaningful sound (narration,
  // spoken words, sounds that carry information). A recording with audio needs
  // synchronized captions; a transcript alone is not equivalent. A silent screen
  // recording sets false and may use captions or a transcript.
  hasAudio: z.boolean(),
});

// A short looping animation. It is shown as a still image first, and the
// animation plays only when the visitor asks for it.
const gifMediaSchema = z.strictObject({
  type: z.literal("gif"),
  src: publicFile("images", ["gif"]),
  still: publicFile("images", ["png", "jpg", "jpeg", "webp"]),
  alt: requiredText,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const DEMO_AVAILABILITIES = ["available", "planned"] as const;

const demoSchema = z
  .strictObject({
    slug: identifier,
    // The slug of the project this recording shows (content/data/projects.yaml).
    project: identifier,
    title: requiredText,
    summary: requiredText,
    availability: z.enum(DEMO_AVAILABILITIES),
    media: z.discriminatedUnion("type", [videoMediaSchema, gifMediaSchema]).optional(),
    walkthrough: uniqueTextList.optional(),
    transcript: requiredText.optional(),
    recordedOn: z.iso.date("must be a date such as 2026-11-25").optional(),
  })
  .superRefine((demo, context) => {
    if (demo.availability === "available" && !demo.media) {
      context.addIssue({
        code: "custom",
        path: ["media"],
        message: "is required when availability is available",
      });
    }
    if (demo.availability === "planned" && (demo.media || demo.recordedOn)) {
      context.addIssue({
        code: "custom",
        path: ["availability"],
        message: "a planned recording has no media or recordedOn yet; set availability: available",
      });
    }
    if (demo.media?.type === "video" && demo.media.hasAudio && !demo.media.captions) {
      context.addIssue({
        code: "custom",
        path: ["media", "captions"],
        message:
          "a video with audio needs synchronized captions (a transcript alone is not enough)",
      });
    }
    if (
      demo.media?.type === "video" &&
      !demo.media.hasAudio &&
      !demo.media.captions &&
      !demo.transcript
    ) {
      context.addIssue({
        code: "custom",
        path: ["media", "captions"],
        message: "a silent video needs captions or a transcript",
      });
    }
  });

export const demosSchema = z.strictObject({
  demos: z
    .array(demoSchema)
    .min(1)
    .superRefine((demos, context) => {
      for (const slug of findDuplicates(demos.map((demo) => demo.slug))) {
        context.addIssue({ code: "custom", message: `duplicate slug "${slug}"` });
      }
    }),
});

export const demosCopySchema = z.strictObject({
  availabilityLabels: z.strictObject({
    available: requiredText,
    planned: requiredText,
  }),
  availabilityLabel: requiredText,
  projectLabel: requiredText,
  durationLabel: requiredText,
  recordedOnLabel: requiredText,
  catalog: z.strictObject({
    eyebrow: requiredText,
    title: requiredText,
    description: requiredText,
  }),
  detail: z.strictObject({
    eyebrow: requiredText,
    detailsTitle: requiredText,
    backAction: linkAction,
    walkthroughTitle: requiredText,
    plannedWalkthroughNote: requiredText,
    transcriptTitle: requiredText,
    relatedTitle: requiredText,
  }),
  media: z.strictObject({
    unavailable: requiredText,
    noPreview: requiredText,
    videoFallback: requiredText,
    downloadLabel: requiredText,
    showAnimationLabel: requiredText,
  }),
});

export type DemosCopy = z.infer<typeof demosCopySchema>;
export type Demo = z.output<typeof demosSchema>["demos"][number];
export type DemoAvailability = Demo["availability"];
export type DemoMedia = NonNullable<Demo["media"]>;

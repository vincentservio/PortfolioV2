# Synthetic test media

Real, playable files for the content-scenario tests (REVAMP_05). They are **test media only**: they are
copied into a temporary `public/` by `tests/fixtures/completedContent.ts` and never ship with the site.
Every frame says "SYNTHETIC TEST" or shows a plain test shape; none of it records a real project.

| File                       | What it is                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `synthetic-recording.mp4`  | The same recording as H.264 (Constrained Baseline) MP4, a keyframe every second, `faststart`, no audio |
| `synthetic-recording.webm` | A silent 4.2-second, 320 × 180 VP8 WebM recorded by Playwright's Chromium                              |
| `synthetic-recording.vtt`  | Two WebVTT captions covering the recording                                                             |
| `synthetic-animation.gif`  | A 96 × 54, 3-frame looping GIF89a (a block moving left to right)                                       |
| `synthetic-still.png`      | The GIF's first frame, shown before the animation is opened                                            |

The demonstration lists the MP4 first and the WebM second, as the owner guide recommends (QA-05):
Playwright's WebKit build on Windows cannot handle WebM and, given a WebM source first, never finishes
loading the page; with the MP4 first, Chromium, Firefox and WebKit all play, pause and seek it.

## Regenerating

The WebM, GIF, still and captions use only tools already in the project (Playwright and Node.js):

```sh
node tests/fixtures/media/make-media.mjs . tests/fixtures/media
```

No project tool encodes H.264, so the MP4 was converted from the WebM with Debian's `ffmpeg` package in a
throwaway container (Docker), outside the project's dependencies:

```sh
docker run --rm -v "$PWD/tests/fixtures/media:/m" node:24-bookworm bash -c \
  "apt-get update -qq && apt-get install -y -qq ffmpeg && \
   ffmpeg -y -i /m/synthetic-recording.webm -c:v libx264 -profile:v baseline -level 3.0 \
   -pix_fmt yuv420p -g 25 -keyint_min 25 -movflags +faststart -an /m/synthetic-recording.mp4"
```

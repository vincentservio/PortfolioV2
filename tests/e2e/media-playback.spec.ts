import { expect, test, type Locator } from "@playwright/test";

import {
  getDemos,
  getDemosCopy,
  getProjects,
  getProjectsCopy,
  getShowcasePreviews,
} from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";
import { getDemoPath } from "@/lib/content/schemas";

// REVAMP_05: real playback of every configured recording, against the static
// export. Content-driven: with no available recording (the owner's content today)
// these tests skip; the synthetic scenarios run them with a real WebM and GIF.

const demos = formatContentForDisplay(getDemos());
const copy = getDemosCopy();
const projectsCopy = getProjectsCopy();
const videoDemos = demos.filter((demo) => demo.media?.type === "video");
const gifDemos = demos.filter((demo) => demo.media?.type === "gif");
const { featuredProject } = getProjects();
const previewRecordings = getShowcasePreviews(featuredProject).filter(
  (preview) => preview.recordingHref !== null,
);

/** "1:45" → 105 seconds. */
function toSeconds(duration: string): number {
  const [minutes = 0, seconds = 0] = duration.split(":").map(Number);
  return minutes * 60 + seconds;
}

function readVideo(video: Locator) {
  return video.evaluate((element: HTMLVideoElement) => ({
    paused: element.paused,
    currentTime: element.currentTime,
    duration: element.duration,
    readyState: element.readyState,
    error: element.error?.code ?? null,
  }));
}

test("no page plays anything on load", async ({ page }) => {
  for (const route of ["/", "/demos", ...demos.map((demo) => getDemoPath(demo.slug))]) {
    await page.goto(route);
    const playing = await page.evaluate(
      () =>
        [...document.querySelectorAll("video, audio")].filter(
          (element) => element.hasAttribute("autoplay") || !(element as HTMLMediaElement).paused,
        ).length,
    );
    expect(playing, route).toBe(0);
  }
});

for (const demo of videoDemos) {
  test(`${getDemoPath(demo.slug)}: the video plays, pauses, seeks and shows captions`, async ({
    page,
    browserName,
  }) => {
    if (demo.media?.type !== "video") return;
    const { media } = demo;
    await page.goto(getDemoPath(demo.slug));
    const video = page.getByRole("main").locator("video");

    // Nothing has started; only metadata may load (duration, size).
    expect((await readVideo(video)).paused).toBe(true);
    await expect.poll(async () => (await readVideo(video)).readyState).toBeGreaterThanOrEqual(1);
    const loaded = await readVideo(video);
    // Playwright's WebKit build on Windows reports WebM as playable but cannot decode
    // it (MEDIA_ERR_SRC_NOT_SUPPORTED); Safari on macOS decodes VP8 WebM. Recorded in
    // the REVAMP_05 report; an MP4 source listed first avoids it (QA-05).
    test.skip(
      browserName === "webkit" && loaded.error === 4,
      "This WebKit build cannot decode the WebM source",
    );
    expect(loaded.error).toBeNull();
    expect(Math.abs(loaded.duration - toSeconds(media.duration))).toBeLessThan(1);

    // Play (muted, as an automated user gesture), then pause.
    await video.evaluate(async (element: HTMLVideoElement) => {
      element.muted = true;
      await element.play();
    });
    await expect.poll(async () => (await readVideo(video)).currentTime).toBeGreaterThan(0.3);
    await video.evaluate((element: HTMLVideoElement) => element.pause());
    const paused = await readVideo(video);
    expect(paused.paused).toBe(true);
    await page.waitForTimeout(400);
    expect((await readVideo(video)).currentTime).toBe(paused.currentTime);

    // Seek to the middle and wait for the browser to finish the seek ("seeked"),
    // which can take a moment under load; then the position must be the target.
    const middle = loaded.duration / 2;
    const seeked = await video.evaluate(
      (element: HTMLVideoElement, time) =>
        new Promise<boolean>((resolve) => {
          element.addEventListener("seeked", () => resolve(true), { once: true });
          setTimeout(() => resolve(false), 15_000);
          element.currentTime = time;
        }),
      middle,
    );
    expect(seeked).toBe(true);
    expect((await readVideo(video)).currentTime).toBeCloseTo(middle, 0);

    // Captions: the track loads its cues when shown.
    if (media.captions) {
      const cues = await video.evaluate(async (element: HTMLVideoElement) => {
        const [track] = element.textTracks;
        if (!track) return 0;
        track.mode = "showing";
        for (let attempt = 0; attempt < 50 && !track.cues?.length; attempt += 1) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        return track.cues?.length ?? 0;
      });
      expect(cues).toBeGreaterThan(0);
    }
    if (demo.transcript) {
      await expect(page.getByRole("heading", { name: copy.detail.transcriptTitle })).toBeVisible();
    }
  });
}

for (const demo of gifDemos) {
  test(`${getDemoPath(demo.slug)}: the animation shows a still until the visitor asks`, async ({
    page,
  }) => {
    if (demo.media?.type !== "gif") return;
    const { media } = demo;
    await page.goto(getDemoPath(demo.slug));
    const main = page.getByRole("main");
    const still = main.locator(`img[src="${media.still}"]`);
    const animation = main.locator(`img[src="${media.src}"]`);

    await expect(still).toBeVisible();
    await expect(animation).toBeHidden();
    await main.getByText(copy.media.showAnimationLabel).click();
    await expect(animation).toBeVisible();
    const size = await animation.evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    });
    expect(size).toEqual([media.width, media.height]);
    if (demo.transcript) {
      await expect(main.getByText(demo.transcript)).toBeVisible();
    }
  });
}

test("a feature preview's recording link opens its demonstration", async ({ page }) => {
  test.skip(previewRecordings.length === 0, "No confirmed preview has a recording yet");
  const [preview] = previewRecordings;
  if (!preview?.recordingHref) return;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const featured = page.getByRole("main").getByRole("region", { name: featuredProject.name });
  const tab = featured.getByRole("tab", { name: preview.label });
  if (await tab.count()) await tab.click();

  // Hidden panels are inert and invisible, so only the selected preview's link matches.
  await featured.getByRole("link", { name: projectsCopy.showcase.recordingLabel }).click();
  await expect(page).toHaveURL(new RegExp(`${preview.recordingHref}$`));
});

import { VideoOff } from "lucide-react";
import Image from "next/image";

import { MediaPlaceholder } from "@/components/portfolio/MediaPlaceholder/MediaPlaceholder";
import type { DemoMedia as DemoMediaRecord, DemosCopy } from "@/lib/content/schemas";

import styles from "./DemoMedia.module.scss";

// The browser needs the file type to pick a source it can play.
const VIDEO_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
};

function getVideoType(source: string): string | undefined {
  return VIDEO_TYPES[source.split(".").pop() ?? ""];
}

interface DemoMediaProps {
  /** The demonstration's title, used as the player's accessible name. */
  title: string;
  /** Undefined while the recording does not exist yet. */
  media: DemoMediaRecord | undefined;
  labels: DemosCopy["media"];
}

/**
 * A demonstration's recording: a native video player, a short animation that
 * plays on request, or an honest placeholder when the recording does not exist.
 * Native controls give keyboard access, captions and fullscreen; nothing autoplays.
 */
export function DemoMedia({ title, media, labels }: DemoMediaProps) {
  if (!media) {
    return <MediaPlaceholder icon={VideoOff} message={labels.unavailable} />;
  }

  if (media.type === "gif") {
    return (
      <div className={styles.animation}>
        {/* The still frame is shown first, so nothing animates until the visitor asks. */}
        <Image
          src={media.still}
          alt={media.alt}
          width={media.width}
          height={media.height}
          unoptimized
          className={styles.image}
        />
        <details className={styles.animationToggle}>
          <summary className={styles.summary}>{labels.showAnimationLabel}</summary>
          <Image
            src={media.src}
            alt={media.alt}
            width={media.width}
            height={media.height}
            unoptimized
            className={styles.image}
          />
        </details>
      </div>
    );
  }

  const [firstSource] = media.sources;
  return (
    // The lint rule cannot see the conditional <track> below. The demos schema
    // requires captions for every video with audio; only a silent recording
    // (hasAudio: false) may use the page's transcript instead of a captions file.
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <video
      controls
      // A hint, not a limit: asks the browser to load little more than the
      // duration and size until the visitor presses play. Browsers may load more.
      preload="metadata"
      playsInline
      poster={media.poster}
      aria-label={title}
      className={styles.video}
    >
      {media.sources.map((source) => (
        <source key={source} src={source} type={getVideoType(source)} />
      ))}
      {media.captions ? (
        <track
          kind="captions"
          src={media.captions.src}
          srcLang={media.captions.language}
          label={media.captions.label}
        />
      ) : null}
      <p>
        {labels.videoFallback} <a href={firstSource}>{labels.downloadLabel}</a>
      </p>
    </video>
  );
}

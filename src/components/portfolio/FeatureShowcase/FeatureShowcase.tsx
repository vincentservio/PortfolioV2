import { ImageOff, PlayCircle } from "lucide-react";

import { MediaPlaceholder } from "@/components/portfolio/MediaPlaceholder/MediaPlaceholder";
import { MediaLightbox } from "@/components/ui/MediaLightbox/MediaLightbox";
import { Tabs } from "@/components/ui/Tabs/Tabs";
import type { ShowcasePreview } from "@/lib/content/schemas";

import styles from "./FeatureShowcase.module.scss";

// What the browser should download for a screenshot: the preview column is about
// half the card from $desktop, and the full width below it.
const IMAGE_SIZES = "(min-width: 1024px) 40vw, 100vw";

interface FeatureShowcaseProps {
  /** The accessible name of the row of preview tabs. */
  label: string;
  /** The project's confirmed feature previews, in content order. */
  previews: ShowcasePreview[];
  /** Shown in a preview's frame until its screenshot is added. */
  placeholderMessage: string;
  /** The link to a preview's recording, once one is available. */
  recordingLabel: string;
  /** The label of the control that opens a screenshot larger. */
  expandLabel: string;
  /** The accessible name of the larger view's close button. */
  closeLabel: string;
}

/**
 * A project's feature previews beside its featured card text: one screenshot (or
 * an honest placeholder) and a short description at a time. Several previews get
 * a row of tabs; a single preview is shown without them.
 */
export function FeatureShowcase({
  label,
  previews,
  placeholderMessage,
  recordingLabel,
  expandLabel,
  closeLabel,
}: FeatureShowcaseProps) {
  const items = previews.map((preview) => ({
    id: preview.id,
    label: preview.label,
    panel: (
      <figure className={styles.figure}>
        <div className={styles.frame}>
          {preview.image ? (
            // A real screenshot can be opened larger; a placeholder never can.
            <MediaLightbox
              src={preview.image.src}
              alt={preview.image.alt}
              sizes={IMAGE_SIZES}
              expandLabel={expandLabel}
              closeLabel={closeLabel}
            />
          ) : (
            <MediaPlaceholder
              icon={ImageOff}
              message={placeholderMessage}
              size="small"
              className={styles.placeholder}
            />
          )}
        </div>
        <figcaption className={styles.caption}>
          {preview.description}
          {preview.recordingHref ? (
            <a href={preview.recordingHref} className={styles.recording}>
              <PlayCircle size={14} />
              {recordingLabel}
            </a>
          ) : null}
        </figcaption>
      </figure>
    ),
  }));

  const [onlyItem] = items;
  if (items.length === 1 && onlyItem) {
    return <div className={styles.showcase}>{onlyItem.panel}</div>;
  }
  return <Tabs label={label} items={items} className={styles.showcase} />;
}

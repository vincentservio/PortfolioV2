"use client";

// A client component only because opening and closing the dialog is interactive.
// It uses the native <dialog>: showModal() makes the rest of the page inert, Escape
// closes it, and the browser keeps focus inside. Focus returns to the image that
// opened it. Nothing opens on its own.

import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useRef, type MouseEvent } from "react";

import styles from "./MediaLightbox.module.scss";

interface MediaLightboxProps {
  /** A real image file in public/. Never use this for a placeholder. */
  src: string;
  alt: string;
  /** The visible label of the button that opens the larger view, e.g. "View larger". */
  expandLabel: string;
  /** The accessible name of the close button. */
  closeLabel: string;
  /** Passed to the inline image: what the browser should download for it. */
  sizes: string;
}

/**
 * An image that fills its container and opens a larger, uncropped view in a modal
 * dialog. The container (not this component) decides the inline size, so adding
 * it never changes a layout.
 */
export function MediaLightbox({ src, alt, expandLabel, closeLabel, sizes }: MediaLightboxProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function open() {
    dialog.current?.showModal();
  }

  function close() {
    dialog.current?.close();
  }

  // A click on the backdrop lands on the dialog element itself, not its content.
  function handleDialogClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) close();
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        className={styles.trigger}
        onClick={open}
      >
        <Image src={src} alt={alt} fill sizes={sizes} unoptimized className={styles.image} />
        <span className={styles.badge}>
          <Maximize2 size={14} />
          {expandLabel}
        </span>
      </button>

      {/* Escape and the close button both fire "close"; focus then returns to the
          image that opened the dialog. The backdrop click is a mouse convenience:
          keyboard users have Escape and the close button. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialog}
        aria-label={alt}
        className={styles.dialog}
        onClick={handleDialogClick}
        onClose={() => trigger.current?.focus()}
      >
        <div className={styles.content}>
          <button
            type="button"
            aria-label={closeLabel}
            title={closeLabel}
            // The dialog's first control, so showModal() moves focus here on open.
            className={styles.close}
            onClick={close}
          >
            <X size={20} />
          </button>
          <div className={styles.stage}>
            <Image
              src={src}
              alt={alt}
              fill
              sizes="100vw"
              unoptimized
              className={styles.largeImage}
            />
          </div>
        </div>
      </dialog>
    </>
  );
}

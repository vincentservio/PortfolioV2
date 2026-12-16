import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import { MediaLightbox } from "./MediaLightbox";

// The browser behavior of the native dialog (inert page, Escape, focus trap) is
// tested in Playwright (overview-dashboard.spec.ts). Here only the component's
// own wiring is checked; jsdom gets minimal dialog methods if it lacks them.
beforeAll(() => {
  const prototype = HTMLDialogElement.prototype;
  if (typeof prototype.showModal !== "function") {
    prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.open = true;
    };
  }
  if (typeof prototype.close !== "function") {
    prototype.close = function close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event("close"));
    };
  }
});

const PROPS = {
  src: "/images/projects/example/main-window.webp",
  alt: "The example main window",
  expandLabel: "View larger",
  closeLabel: "Close larger view",
  sizes: "100vw",
};

function getDialog() {
  const dialog = document.querySelector("dialog");
  if (!dialog) throw new Error("No dialog rendered");
  return dialog;
}

describe("MediaLightbox", () => {
  it("shows the image inside a labelled button that opens a dialog", () => {
    render(<MediaLightbox {...PROPS} />);

    const trigger = screen.getByRole("button", { name: /View larger/ });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.querySelector("img")?.getAttribute("alt")).toBe(PROPS.alt);
    expect(getDialog().open).toBe(false);
  });

  it("opens the larger, uncropped image in a named dialog with a close button", () => {
    render(<MediaLightbox {...PROPS} />);

    fireEvent.click(screen.getByRole("button", { name: /View larger/ }));

    const dialog = getDialog();
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute("aria-label")).toBe(PROPS.alt);
    expect(dialog.querySelector("img")?.getAttribute("src")).toBe(PROPS.src);
    expect(dialog.querySelector(`button[aria-label="${PROPS.closeLabel}"]`)).not.toBeNull();
  });

  it("closes with the close button and returns focus to the image that opened it", () => {
    render(<MediaLightbox {...PROPS} />);
    const trigger = screen.getByRole("button", { name: /View larger/ });
    fireEvent.click(trigger);

    const close = getDialog().querySelector<HTMLButtonElement>(
      `button[aria-label="${PROPS.closeLabel}"]`,
    );
    if (!close) throw new Error("No close button");
    fireEvent.click(close);

    expect(getDialog().open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("closes on a backdrop click but not on a click inside the content", () => {
    render(<MediaLightbox {...PROPS} />);
    fireEvent.click(screen.getByRole("button", { name: /View larger/ }));
    const dialog = getDialog();

    const largeImage = dialog.querySelector("img");
    if (!largeImage) throw new Error("No large image");
    fireEvent.click(largeImage);
    expect(dialog.open).toBe(true);

    fireEvent.click(dialog);
    expect(dialog.open).toBe(false);
  });
});

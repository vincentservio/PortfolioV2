import { Check, ShieldCheck } from "lucide-react";

import styles from "./RedactionPreview.module.scss";

const CAPTION_ID = "redaction-preview-caption";

interface ExampleLine {
  key: string;
  value: string;
}

interface RedactionPreviewProps {
  windowTitle: string;
  inputLabel: string;
  input: ExampleLine[];
  outputSummary: string;
  output: ExampleLine[];
  /** States that the example is an illustration, so it is never mistaken for a screenshot. */
  caption: string;
}

function formatLine(line: ExampleLine) {
  return `${line.key}=${line.value}`;
}

/**
 * An illustrative before-and-after of clipboard redaction, built from text with
 * synthetic values. It is drawn in HTML, not a screenshot, and its caption says so.
 */
export function RedactionPreview({
  windowTitle,
  inputLabel,
  input,
  outputSummary,
  output,
  caption,
}: RedactionPreviewProps) {
  return (
    // aria-labelledby makes the caption the figure's name in every browser and screen reader.
    <figure aria-labelledby={CAPTION_ID} className={styles.figure}>
      <div className={styles.window}>
        <div className={styles.titleBar}>
          <span className={styles.windowDots} aria-hidden="true" />
          <span className={styles.windowTitle}>{windowTitle}</span>
        </div>

        <div className={styles.body}>
          <div className={styles.input}>
            <p className={styles.panelLabel}>
              <ShieldCheck size={16} />
              {inputLabel}
            </p>
            <pre className={styles.code}>
              <code>{input.map(formatLine).join("\n")}</code>
            </pre>
          </div>

          <div className={styles.output}>
            <p className={styles.outputSummary}>
              <Check size={16} />
              {outputSummary}
            </p>
            <pre className={styles.code}>
              <code>{output.map(formatLine).join("\n")}</code>
            </pre>
          </div>
        </div>
      </div>
      <figcaption id={CAPTION_ID} className={styles.caption}>
        {caption}
      </figcaption>
    </figure>
  );
}

import type { ReactNode } from "react";

import { ResumeIcon } from "@/components/portfolio/ResumeIcon/ResumeIcon";
import type {
  PracticeIllustration as IllustrationName,
  ResumeIcon as ResumeIconName,
} from "@/lib/content/schemas";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./PracticeIllustration.module.scss";

const SCENE_CLASS_NAMES: Record<IllustrationName, string | undefined> = {
  switch: styles.switch,
  trace: styles.trace,
  layers: styles.layers,
  window: styles.window,
  chart: styles.chart,
  focus: styles.focus,
  orbit: styles.orbit,
  frame: styles.frame,
};

// The shapes each complete drawing is made of. "focus", "orbit" and "frame" are
// drawn by the stylesheet alone, around the row's icon.
const SCENE_PARTS: Record<IllustrationName, ReactNode> = {
  // A crescent moon over a switch (the Dark Mode release).
  switch: (
    <>
      <span className={styles.moon} />
      <span className={styles.toggle} />
    </>
  ),
  // A trace that branches into three paths, one of them still dashed.
  trace: (
    <>
      <span className={joinClassNames(styles.branch, styles.branchTop)} />
      <span className={joinClassNames(styles.branch, styles.branchMiddle)} />
      <span className={joinClassNames(styles.branch, styles.branchBottom)} />
      <span className={styles.stem} />
    </>
  ),
  // Three stacked surfaces, the top one showing a small layout.
  layers: (
    <>
      <span className={joinClassNames(styles.plane, styles.planeBack)} />
      <span className={joinClassNames(styles.plane, styles.planeMiddle)} />
      <span className={joinClassNames(styles.plane, styles.planeFront)} />
    </>
  ),
  // An application window divided into panels.
  window: (
    <span className={styles.screen}>
      <span className={joinClassNames(styles.panel, styles.panelMain)} />
      <span className={joinClassNames(styles.panel, styles.panelTop)} />
      <span className={joinClassNames(styles.panel, styles.panelBottom)} />
    </span>
  ),
  // Four bars, the last one highlighted. Decorative: it shows no data.
  chart: (
    <>
      <span className={joinClassNames(styles.bar, styles.barLow)} />
      <span className={joinClassNames(styles.bar, styles.barHigh)} />
      <span className={joinClassNames(styles.bar, styles.barMiddle)} />
      <span className={joinClassNames(styles.bar, styles.barAccent)} />
    </>
  ),
  focus: null,
  orbit: null,
  frame: null,
};

interface PracticeIllustrationProps {
  scene: IllustrationName;
  /** The icon a "focus", "orbit" or "frame" drawing frames. */
  icon?: ResumeIconName;
}

/**
 * A small line drawing beside a practice row: blue lines with one cyan accent
 * over a faint dot grid, drawn entirely with CSS. Purely decorative, so it is
 * hidden from assistive technology.
 */
export function PracticeIllustration({ scene, icon }: PracticeIllustrationProps) {
  return (
    <div className={joinClassNames(styles.drawing, SCENE_CLASS_NAMES[scene])} aria-hidden="true">
      {SCENE_PARTS[scene]}
      {icon ? <ResumeIcon name={icon} className={styles.icon} /> : null}
    </div>
  );
}

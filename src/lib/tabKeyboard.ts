// Keyboard support shared by the WAI-ARIA tab lists (Tabs, CategoryBrowser):
// the arrow keys of the list's direction move to the next or previous tab,
// wrapping at both ends, and Home and End move to the first and last tab.

export type TabListOrientation = "horizontal" | "vertical";

const ARROW_KEYS: Record<TabListOrientation, { next: string; previous: string }> = {
  horizontal: { next: "ArrowRight", previous: "ArrowLeft" },
  vertical: { next: "ArrowDown", previous: "ArrowUp" },
};

/** The index of the tab a key moves to, or undefined when the key does not move the selection. */
export function findTabIndexForKey(
  key: string,
  currentIndex: number,
  tabCount: number,
  orientation: TabListOrientation,
): number | undefined {
  const lastIndex = tabCount - 1;
  const arrows = ARROW_KEYS[orientation];

  if (key === arrows.next) return currentIndex === lastIndex ? 0 : currentIndex + 1;
  if (key === arrows.previous) return currentIndex === 0 ? lastIndex : currentIndex - 1;
  if (key === "Home") return 0;
  if (key === "End") return lastIndex;
  return undefined;
}

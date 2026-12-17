// Keyboard support for a grid of toggle buttons laid out in rows (the résumé's
// Engineering practices topics, REVAMP_07.1): Left and Right move to the previous
// and next button, wrapping at both ends; Up and Down move one row, wrapping to
// the same column at the other end; Home and End move to the first and last button.

/** The index a key moves to, or undefined when the key does not move the selection. */
export function findGridIndexForKey(
  key: string,
  currentIndex: number,
  buttonCount: number,
  columnCount: number,
): number | undefined {
  const lastIndex = buttonCount - 1;

  if (key === "ArrowRight") return currentIndex === lastIndex ? 0 : currentIndex + 1;
  if (key === "ArrowLeft") return currentIndex === 0 ? lastIndex : currentIndex - 1;
  if (key === "ArrowDown") return findIndexInNextRow(currentIndex, lastIndex, columnCount);
  if (key === "ArrowUp") return findIndexInPreviousRow(currentIndex, lastIndex, columnCount);
  if (key === "Home") return 0;
  if (key === "End") return lastIndex;
  return undefined;
}

/** The button below, or the first row's button in the same column. */
function findIndexInNextRow(currentIndex: number, lastIndex: number, columnCount: number) {
  const below = currentIndex + columnCount;
  return below <= lastIndex ? below : currentIndex % columnCount;
}

/** The button above, or the last button in the same column (a short last row may lack it). */
function findIndexInPreviousRow(currentIndex: number, lastIndex: number, columnCount: number) {
  const above = currentIndex - columnCount;
  if (above >= 0) return above;
  const column = currentIndex % columnCount;
  const lastRowStart = Math.floor(lastIndex / columnCount) * columnCount;
  const inLastRow = lastRowStart + column;
  return inLastRow <= lastIndex ? inLastRow : inLastRow - columnCount;
}

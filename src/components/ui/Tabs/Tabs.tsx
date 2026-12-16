"use client";

// A client component only because choosing a tab is interactive. The panels are
// rendered on the server and passed in, so only the labels and the selected index
// live here. WAI-ARIA tabs pattern with automatic activation: the arrow keys, Home
// and End move focus and selection together. Nothing changes on its own.

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./Tabs.module.scss";

export interface TabItem {
  /** Unique within the list; used for the element ids. */
  id: string;
  label: string;
  /** The rendered content of the tab's panel. */
  panel: ReactNode;
}

interface TabsProps {
  /** The accessible name of the tab list. */
  label: string;
  items: TabItem[];
  className?: string;
}

/**
 * A row of tabs above their panels. Every panel is rendered, stacked in the same
 * place, and only the selected one is visible, so switching tabs never changes the
 * component's size or moves anything around it.
 */
export function Tabs({ label, items, className }: TabsProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const tabList = useRef<HTMLDivElement>(null);
  const idPrefix = useId();

  function getTabId(item: TabItem) {
    return `${idPrefix}-tab-${item.id}`;
  }

  function getPanelId(item: TabItem) {
    return `${idPrefix}-panel-${item.id}`;
  }

  function selectAndFocus(index: number) {
    setSelectedIndex(index);
    tabList.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const lastIndex = items.length - 1;
    const targets: Partial<Record<string, number>> = {
      ArrowRight: selectedIndex === lastIndex ? 0 : selectedIndex + 1,
      ArrowLeft: selectedIndex === 0 ? lastIndex : selectedIndex - 1,
      Home: 0,
      End: lastIndex,
    };
    const targetIndex = targets[event.key];
    if (targetIndex === undefined) return;
    event.preventDefault();
    selectAndFocus(targetIndex);
  }

  return (
    <div className={joinClassNames(styles.tabs, className)}>
      <div ref={tabList} role="tablist" aria-label={label} className={styles.tabList}>
        {items.map((item, index) => {
          const isSelected = index === selectedIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={getTabId(item)}
              aria-selected={isSelected}
              aria-controls={getPanelId(item)}
              // Roving focus: Tab reaches the selected tab only; the arrow keys move between tabs.
              tabIndex={isSelected ? 0 : -1}
              className={joinClassNames(styles.tab, isSelected && styles.isSelected)}
              onClick={() => setSelectedIndex(index)}
              onKeyDown={handleKeyDown}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className={styles.panels}>
        {items.map((item, index) => {
          const isSelected = index === selectedIndex;
          return (
            <div
              key={item.id}
              role="tabpanel"
              id={getPanelId(item)}
              aria-labelledby={getTabId(item)}
              // The panel takes focus only when it is shown (WAI-ARIA tabs pattern);
              // a hidden panel is inert, so nothing inside it can be reached.
              tabIndex={isSelected ? 0 : -1}
              inert={!isSelected}
              className={joinClassNames(styles.panel, !isSelected && styles.isHidden)}
            >
              {item.panel}
            </div>
          );
        })}
      </div>
    </div>
  );
}

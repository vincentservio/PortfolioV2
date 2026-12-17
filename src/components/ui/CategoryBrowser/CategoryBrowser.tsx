"use client";

// A client component only because choosing a category is interactive. The
// panels and icons are rendered on the server and passed in, so only the labels
// and the selected id live here. Two controls share that one state, and CSS
// shows exactly one of them, so a person and assistive technology only ever meet
// the control that fits the width: a vertical WAI-ARIA tab list (automatic
// activation) from $tabletPortrait, a native select below it (and in a browser
// too narrow for its list, which only enlarged text causes). Resizing keeps the
// selected category, because both controls read the same state.

import { ChevronDown } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { joinClassNames } from "@/lib/joinClassNames";
import { findTabIndexForKey } from "@/lib/tabKeyboard";

import styles from "./CategoryBrowser.module.scss";

export interface BrowserCategory {
  /** Unique within the browser; used for the element ids. */
  id: string;
  label: string;
  /** A decorative line icon, rendered on the server. */
  icon: ReactNode;
  /** The rendered content of the category's panel. */
  panel: ReactNode;
  /** "omit": left off paper, for a category that repeats others (Core stack). */
  print?: "include" | "omit";
}

interface CategoryBrowserProps {
  /** The accessible name of the tab list and of the select. */
  label: string;
  /** At least one category; every one should have content (empty ones are left out by the page). */
  categories: BrowserCategory[];
  /** The category selected first. An unknown id selects the first category. */
  defaultCategoryId: string;
}

/**
 * One category at a time: a list of category names beside the selected
 * category's panel. Only the selected panel is displayed; on paper every
 * category prints under its own label.
 */
export function CategoryBrowser({ label, categories, defaultCategoryId }: CategoryBrowserProps) {
  const initialCategory =
    categories.find((category) => category.id === defaultCategoryId) ?? categories[0];
  const [selectedId, setSelectedId] = useState(initialCategory?.id);
  const tabList = useRef<HTMLDivElement>(null);
  const idPrefix = useId();
  const selectId = `${idPrefix}-select`;
  const selectedIndex = categories.findIndex((category) => category.id === selectedId);
  const selectedCategory = categories[selectedIndex];

  function getTabId(category: BrowserCategory) {
    return `${idPrefix}-tab-${category.id}`;
  }

  function getPanelId(category: BrowserCategory) {
    return `${idPrefix}-panel-${category.id}`;
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const targetIndex = findTabIndexForKey(event.key, selectedIndex, categories.length, "vertical");
    const target = targetIndex === undefined ? undefined : categories[targetIndex];
    if (!target || targetIndex === undefined) return;
    event.preventDefault();
    setSelectedId(target.id);
    tabList.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[targetIndex]?.focus();
  }

  return (
    <div className={styles.browser}>
      <div className={styles.layout}>
        <div
          ref={tabList}
          role="tablist"
          aria-label={label}
          aria-orientation="vertical"
          className={styles.tabList}
        >
          {categories.map((category) => {
            const isSelected = category.id === selectedId;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={getTabId(category)}
                aria-selected={isSelected}
                aria-controls={getPanelId(category)}
                // Roving focus: Tab reaches the selected tab only; the arrow keys move between tabs.
                tabIndex={isSelected ? 0 : -1}
                className={joinClassNames(styles.tab, isSelected && styles.isSelected)}
                onClick={() => setSelectedId(category.id)}
                onKeyDown={handleTabKeyDown}
              >
                <span className={styles.tabIcon} aria-hidden="true">
                  {category.icon}
                </span>
                <span className={styles.tabLabel}>{category.label}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.selectField}>
          <label htmlFor={selectId} className={styles.selectLabel}>
            {label}
          </label>
          <span className={styles.selectIcon} aria-hidden="true">
            {selectedCategory?.icon}
          </span>
          <select
            id={selectId}
            value={selectedId}
            className={styles.select}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
          <ChevronDown size={18} aria-hidden="true" className={styles.selectChevron} />
        </div>

        <div className={styles.panels}>
          {categories.map((category) => {
            const isSelected = category.id === selectedId;
            return (
              <div
                key={category.id}
                role="tabpanel"
                id={getPanelId(category)}
                aria-labelledby={getTabId(category)}
                // The shown panel takes focus (WAI-ARIA tabs pattern). A hidden panel
                // is not displayed, so nothing inside it can be reached.
                tabIndex={0}
                hidden={!isSelected}
                className={joinClassNames(
                  styles.panel,
                  category.print === "omit" && styles.isOmittedFromPrint,
                )}
              >
                {/* Paper has no category list, so each printed panel names its category. */}
                <p className={styles.printLabel}>{category.label}</p>
                {category.panel}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

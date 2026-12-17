"use client";

// A client component only because choosing a category is interactive. The
// panels and icons are rendered on the server and passed in, so only the labels
// and the selected id live here. Two controls share that one state, and CSS
// shows exactly one of them, so a person and assistive technology only ever meet
// the control that fits the width: a vertical WAI-ARIA tab list (automatic
// activation) from $tabletPortrait, a native select below it (and in a browser
// too narrow for its list, which only enlarged text causes). Resizing keeps the
// selected category, because both controls read the same state.
//
// REVAMP_07.1: the roles follow the control that is actually displayed. With the
// tab list, the panel is its tabpanel; with the select, the panel is an ordinary
// region named after the selected category, so nothing refers to hidden tabs.
// The page renders with tab roles; once mounted, the component reads which
// control CSS displays (again whenever its size changes, which is when a media
// or container query can switch it) and moves keyboard focus to the other
// control if the focused one has just been hidden.

import { ChevronDown } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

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

type DisplayedControl = "tabs" | "select";

/**
 * One category at a time: a list of category names beside the selected
 * category's panel. Only the selected panel is displayed; on paper every
 * category prints under its own label.
 */
export function CategoryBrowser({ label, categories, defaultCategoryId }: CategoryBrowserProps) {
  const initialCategory =
    categories.find((category) => category.id === defaultCategoryId) ?? categories[0];
  const [selectedId, setSelectedId] = useState(initialCategory?.id);
  const [displayedControl, setDisplayedControl] = useState<DisplayedControl>("tabs");
  const browser = useRef<HTMLDivElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const select = useRef<HTMLSelectElement>(null);
  // Which control had keyboard focus, kept while CSS hides it so focus can follow.
  const focusedControl = useRef<DisplayedControl | null>(null);
  const idPrefix = useId();
  const selectId = `${idPrefix}-select`;
  const selectedIndex = categories.findIndex((category) => category.id === selectedId);
  const selectedCategory = categories[selectedIndex];
  const hasTabRoles = displayedControl === "tabs";

  useEffect(() => {
    const browserElement = browser.current;
    const tabListElement = tabList.current;
    // Without ResizeObserver (very old browsers, the jsdom test environment) the tab roles stay.
    if (!browserElement || !tabListElement || typeof ResizeObserver === "undefined") {
      return undefined;
    }

    const observer = new ResizeObserver(() => {
      const control = getComputedStyle(tabListElement).display === "none" ? "select" : "tabs";
      setDisplayedControl(control);
      // Focus was on the control that has just been hidden: give it to the other one.
      const focusedBefore = focusedControl.current;
      if (focusedBefore === null || focusedBefore === control) return;
      if (control === "select") {
        select.current?.focus();
      } else {
        tabListElement.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
      }
    });
    observer.observe(browserElement);
    return () => observer.disconnect();
  }, []);

  function getTabId(category: BrowserCategory) {
    return `${idPrefix}-tab-${category.id}`;
  }

  function getPanelId(category: BrowserCategory) {
    return `${idPrefix}-panel-${category.id}`;
  }

  /**
   * Forgets the focused control when focus really moves elsewhere. A control
   * that CSS has just hidden loses focus too, but is no longer rendered: then
   * the observer above moves focus to the control that replaced it.
   */
  function handleControlBlur(event: FocusEvent<HTMLElement>) {
    const wasHidden = event.currentTarget.getClientRects().length === 0;
    if (!wasHidden) focusedControl.current = null;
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
    <div ref={browser} className={styles.browser}>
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
                onFocus={() => {
                  focusedControl.current = "tabs";
                }}
                onBlur={handleControlBlur}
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
            ref={select}
            id={selectId}
            value={selectedId}
            className={styles.select}
            onChange={(event) => setSelectedId(event.target.value)}
            onFocus={() => {
              focusedControl.current = "select";
            }}
            onBlur={handleControlBlur}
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
                id={getPanelId(category)}
                role={hasTabRoles ? "tabpanel" : "region"}
                aria-labelledby={hasTabRoles ? getTabId(category) : undefined}
                aria-label={hasTabRoles ? undefined : category.label}
                // With tabs, the shown panel takes focus (WAI-ARIA tabs pattern). With
                // the select it is ordinary content, not a keyboard stop. A hidden panel
                // is not displayed, so nothing inside it can be reached.
                tabIndex={hasTabRoles ? 0 : undefined}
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

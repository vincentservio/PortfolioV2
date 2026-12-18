"use client";

// A client component only because choosing a topic is interactive. The rows are
// rendered on the server and passed in, so only the labels and the selected id
// live here.
//
// Stability (REVAMP_07.1): every topic's rows are always laid out, stacked in one
// grid whose rows are shared by all topics, and only the selected topic is
// visible. Each grid row is as tall as the tallest row in that position across
// all topics, so switching never moves the card, a button, a row or a divider,
// and nothing is measured in JavaScript. The other topics are hidden with
// visibility, inert and aria-hidden: they cannot be seen, reached or announced.

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { findGridIndexForKey } from "@/lib/gridKeyboard";
import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./TopicSwitcher.module.scss";

/** The stylesheet lays the buttons out in four columns (two with enlarged text). */
const DEFAULT_COLUMN_COUNT = 4;

/** The stylesheet sizes the shared grid for at most this many rows per topic. */
export const MAX_TOPIC_ROWS = 6;

export interface SwitcherTopic {
  /** Unique within the switcher. Logic uses it, never the label. */
  id: string;
  /** The short text on the button. */
  label: string;
  /** The full name: the button's accessible name and the rows' region name. It contains the label. */
  name: string;
  /** The topic's rows in order, rendered on the server. Each id is unique within the topic. */
  rows: { id: string; content: ReactNode }[];
}

interface TopicSwitcherProps {
  /** The accessible name of the group of buttons. */
  label: string;
  topics: SwitcherTopic[];
  /** The topic selected first. An unknown id selects the first topic. */
  defaultTopicId: string;
}

/**
 * A labelled group of toggle buttons (aria-pressed) above the selected topic's
 * rows. Every topic is one click, tap or key away; the arrow keys move between
 * buttons by column and row, and Home and End to the first and last.
 */
export function TopicSwitcher({ label, topics, defaultTopicId }: TopicSwitcherProps) {
  const initialTopic = topics.find((topic) => topic.id === defaultTopicId) ?? topics[0];
  const [selectedId, setSelectedId] = useState(initialTopic?.id);
  const buttonGroup = useRef<HTMLDivElement>(null);
  const regionId = `${useId()}-rows`;
  const selectedIndex = topics.findIndex((topic) => topic.id === selectedId);
  const rowCount = Math.min(
    Math.max(0, ...topics.map((topic) => topic.rows.length)),
    MAX_TOPIC_ROWS,
  );

  // Every button is its own Tab stop, so the focused button (the one pressed on,
  // at focusedIndex) need not be the selected one: the keys move from it.
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, focusedIndex: number) {
    const targetIndex = findGridIndexForKey(
      event.key,
      focusedIndex,
      topics.length,
      countColumns(buttonGroup.current),
    );
    const target = targetIndex === undefined ? undefined : topics[targetIndex];
    if (!target || targetIndex === undefined) return;
    event.preventDefault();
    setSelectedId(target.id);
    buttonGroup.current?.querySelectorAll("button")[targetIndex]?.focus();
  }

  return (
    <div className={styles.switcher}>
      <div ref={buttonGroup} role="group" aria-label={label} className={styles.buttons}>
        {topics.map((topic, index) => {
          const isSelected = topic.id === selectedId;
          return (
            <button
              key={topic.id}
              type="button"
              aria-pressed={isSelected}
              aria-controls={regionId}
              // The full name only when it says more than the visible label.
              aria-label={topic.name === topic.label ? undefined : topic.name}
              className={joinClassNames(styles.button, isSelected && styles.isSelected)}
              onClick={() => setSelectedId(topic.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {topic.label}
            </button>
          );
        })}
      </div>

      <section
        id={regionId}
        aria-label={topics[selectedIndex]?.name}
        className={styles.views}
        data-rows={rowCount}
      >
        {topics.map((topic) => {
          const isSelected = topic.id === selectedId;
          return (
            <ul
              key={topic.id}
              className={joinClassNames(styles.view, !isSelected && styles.isHidden)}
              aria-hidden={isSelected ? undefined : true}
              inert={!isSelected}
            >
              {topic.rows.map((row) => (
                <li key={row.id} className={styles.row}>
                  {row.content}
                </li>
              ))}
            </ul>
          );
        })}
      </section>
    </div>
  );
}

/**
 * How many columns the buttons are in now. The stylesheet decides (four, or two
 * when enlarged text needs the room), so Up and Down follow what is on screen.
 */
function countColumns(group: HTMLElement | null): number {
  const tracks = group ? getComputedStyle(group).gridTemplateColumns : "none";
  // "none" (or nothing) when the grid is not laid out, as in tests without CSS.
  if (!tracks || tracks === "none") return DEFAULT_COLUMN_COUNT;
  return tracks.split(" ").filter(Boolean).length;
}

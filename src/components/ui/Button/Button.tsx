import type { ComponentProps } from "react";

import { joinClassNames } from "@/lib/joinClassNames";

import styles from "./Button.module.scss";

export type ButtonVariant = "primary" | "secondary" | "accent" | "subtle" | "link";

/**
 * The one place that maps a variant to its classes. Button, ButtonLink and
 * IconButton all use it, so every action looks and behaves the same.
 */
export function getButtonClassName(
  variant: ButtonVariant,
  ...extraClassNames: (string | undefined)[]
) {
  return joinClassNames(styles.button, styles[variant], ...extraClassNames);
}

type ButtonProps = Omit<ComponentProps<"button">, "style"> & {
  variant?: ButtonVariant;
};

/** A native button for actions. Use ButtonLink for navigation. */
export function Button({
  variant = "primary",
  type = "button",
  className,
  ...buttonProps
}: ButtonProps) {
  return <button type={type} className={getButtonClassName(variant, className)} {...buttonProps} />;
}
